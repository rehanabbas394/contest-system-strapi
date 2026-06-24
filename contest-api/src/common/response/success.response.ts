import { Response } from "../interface/response";

export function successResponse(
  message: string,
  status: string,
  statusCode: number,
  data: any,
): Response {
  return {
    status,
    message: message,
    statusCode: statusCode,
    data: data,
  };
}