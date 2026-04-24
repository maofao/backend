export interface ApiErrorBody {
  statusCode: number;
  message: string;
  code: string;
  requestId: string;
  timestamp: string;
  details?: unknown;
}
