/** An error that the user may read. Everything else becomes a 500 without details. */
export class ShopError extends Error {
  constructor(status, message, headers = {}) {
    super(message);
    this.status = status;
    this.headers = headers;
  }
}
