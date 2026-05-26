export function success(payload: object = {}) {
    return Response.json(payload, { status: 200 });
}

export function notFound(payload: object = {}) {
    return Response.json(payload, { status: 404 });
}

export function notAuthenticated(payload: object = {}) {
    return Response.json(payload, { status: 401 });
}

export function notAllowed(payload: object = {}) {
    return Response.json(payload, { status: 403 });
}

export function redirect(destination: string, permanent: boolean = false) {
    return Response.redirect(destination, permanent ? 301 : 302);
}