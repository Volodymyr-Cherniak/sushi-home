// Small helper for admin requests. The x-admin header lets the server tell our page
// apart from other sites (together with the SameSite cookie).
export async function adminApi(name, {method = 'GET', body} = {}) {
  const res = await fetch(`/.netlify/functions/${name}`, {
    method,
    credentials: 'same-origin',
    cache: 'no-store',
    headers: {
      'x-admin': '1',
      ...(body !== undefined && !(body instanceof Blob) ? {'Content-Type': 'application/json'} : {}),
    },
    body: body === undefined ? undefined : body instanceof Blob ? body : JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  return {status: res.status, ...data};
}
