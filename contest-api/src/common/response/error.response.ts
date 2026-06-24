import { HttpStatus } from "@nestjs/common";
import { Response } from "../interface/response";

export function errorResponse(
  message: string,
  status: string,
  statusCode: number,
): Response {
  return {
    message,
    status: status,
    statusCode: statusCode || HttpStatus.INTERNAL_SERVER_ERROR,
    data: null,
  };
}
