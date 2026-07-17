// Error con codigo HTTP, para responder mensajes claros al cliente.
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
