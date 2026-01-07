export interface IExceptionResponse {
  statusCode: number;
  message: string | string[];
  error: string;
  timestamp: string;
  path: string;
}

export interface IHttpExceptionResponse {
  message?: string | string[];
  error?: string;
  statusCode?: number;
}
