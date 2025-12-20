export class AppErr extends Error {
  constructor(message, statusCode = 500, code = 'ERROR', details = null) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}
