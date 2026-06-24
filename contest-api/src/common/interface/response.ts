export interface Response<T = unknown> {
  status: string;
  message: string;
  statusCode: number;
  data: T | null;
}
