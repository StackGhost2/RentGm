import type { RequestHandler } from "express";
import { AppError } from "../../shared/AppError.js";
import { asyncHandler } from "../../shared/asyncHandler.js";
import {
  decideVerification,
  listAdminReports,
  listAdminUsers,
  listAdminVerifications,
  submitReport,
  submitVerification,
  updateAdminReport,
  updateAdminUserStatus,
} from "./admin.service.js";
import {
  recordIdSchema,
  reportSubmissionSchema,
  reportUpdateSchema,
  updateUserStatusSchema,
  userIdSchema,
  verificationDecisionSchema,
  verificationSubmissionSchema,
} from "./admin.schemas.js";

const getUserId = (request: Parameters<RequestHandler>[0]) => {
  if (!request.authUser) throw new AppError("Authentication required.", 401);
  return request.authUser.id;
};

export const getAdminUsers: RequestHandler = asyncHandler(async (_request, response) => {
  response.json({ data: await listAdminUsers() });
});

export const patchAdminUserStatus: RequestHandler = asyncHandler(async (request, response) => {
  const id = userIdSchema.safeParse(request.params.id);
  const body = updateUserStatusSchema.safeParse(request.body);
  if (!id.success || !body.success) throw new AppError("User status update details are invalid.", 400);
  response.json({ data: await updateAdminUserStatus(getUserId(request), id.data, body.data.status) });
});

export const getAdminVerifications: RequestHandler = asyncHandler(async (_request, response) => {
  response.json({ data: await listAdminVerifications() });
});

export const postVerification: RequestHandler = asyncHandler(async (request, response) => {
  const body = verificationSubmissionSchema.safeParse(request.body);
  if (!body.success) throw new AppError("Verification submission details are invalid.", 400);
  const result = await submitVerification(getUserId(request), body.data.propertyId, body.data.documents);
  response.status(201).json({ data: result });
});

export const patchVerification: RequestHandler = asyncHandler(async (request, response) => {
  const id = recordIdSchema.safeParse(request.params.id);
  const body = verificationDecisionSchema.safeParse(request.body);
  if (!id.success || !body.success) throw new AppError("Verification decision details are invalid.", 400);
  response.json({ data: await decideVerification(id.data, body.data.status, body.data.notes) });
});

export const getAdminReports: RequestHandler = asyncHandler(async (_request, response) => {
  response.json({ data: await listAdminReports() });
});

export const postReport: RequestHandler = asyncHandler(async (request, response) => {
  const body = reportSubmissionSchema.safeParse(request.body);
  if (!body.success) throw new AppError("Report submission details are invalid.", 400);
  const result = await submitReport(getUserId(request), body.data.reason, body.data.description, body.data.propertyId);
  response.status(201).json({ data: result });
});

export const patchReport: RequestHandler = asyncHandler(async (request, response) => {
  const id = recordIdSchema.safeParse(request.params.id);
  const body = reportUpdateSchema.safeParse(request.body);
  if (!id.success || !body.success) throw new AppError("Report update details are invalid.", 400);
  response.json({ data: await updateAdminReport(id.data, body.data.status, body.data.adminNote) });
});
