// Use relative URLs for both Vite development and Express production.
export async function request(path, method = 'GET', body) {
    const options = { method };
    if (body !== undefined) {
        options.headers = { 'Content-Type': 'application/json' };
        options.body = JSON.stringify(body);
    }
    let response;
    try {
        response = await fetch('/api' + path, options);
    } catch (error) {
        throw new Error('Cannot reach the server. Make sure the backend is running.');
    }
    let data;
    try {
        data = await response.json();
    } catch (error) {
        throw new Error('The server did not return a valid response.');
    }
    if (!response.ok) {
        throw new Error(data.error || 'The request failed.');
    }
    return data;
}
