// Netlify Function: POST /api/save
// Saves site data (works, notes, archive, about) to Netlify Blobs.
// Called by admin.html when user clicks "Save All".

const SITE_ID = '114377b0-3878-4580-8349-5022c4758d5d';
const STORE   = 'site-data';

async function blobPut(key, value, token) {
  const url = `https://api.netlify.com/api/v1/blobs/${SITE_ID}/${STORE}/${key}`;
  const res = await fetch(url, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(value)
  });
  if (!res.ok) throw new Error(`Blob PUT failed: ${res.status} ${await res.text()}`);
}

exports.handler = async function(event) {
  // CORS headers
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  const token = process.env.NETLIFY_TOKEN;
  if (!token) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: 'No token configured' }) };
  }

  let body;
  try {
    body = JSON.parse(event.body);
  } catch(e) {
    return { statusCode: 400, headers, body: JSON.stringify({ error: 'Invalid JSON' }) };
  }

  try {
    // Save each section that was provided
    const saves = [];
    if (body.works   !== undefined) saves.push(blobPut('works',   body.works,   token));
    if (body.notes   !== undefined) saves.push(blobPut('notes',   body.notes,   token));
    if (body.archive !== undefined) saves.push(blobPut('archive', body.archive, token));
    if (body.about   !== undefined) saves.push(blobPut('about',   body.about,   token));
    await Promise.all(saves);

    return { statusCode: 200, headers, body: JSON.stringify({ ok: true }) };
  } catch(e) {
    console.error(e);
    return { statusCode: 500, headers, body: JSON.stringify({ error: e.message }) };
  }
};
