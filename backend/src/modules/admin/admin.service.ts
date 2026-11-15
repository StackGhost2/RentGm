import { randomBytes } from "node:crypto";
import type {
  ReportReason,
  ReportStatus,
  UserAccountStatus,
  VerificationStatus,
} from "../../generated/prisma/client.js";
import { getPrismaClient } from "../../db/prisma.js";
import { AppError } from "../../shared/AppError.js";

const userStatusToDb: Record<string, UserAccountStatus> = {
  Active: "ACTIVE",
  Pending: "PENDING",
  Suspended: "SUSPENDED",
};
const userStatusFromDb: Record<UserAccountStatus, string> = {
  ACTIVE: "Active",
  PENDING: "Pending",
  SUSPENDED: "Suspended",
};
const verificationStatusToDb: Record<string, VerificationStatus> = {
  Pending: "PENDING",
  Verified: "VERIFIED",
  Rejected: "REJECTED",
};
const verificationStatusFromDb: Record<VerificationStatus, string> = {
  PENDING: "Pending",
  VERIFIED: "Verified",
  REJECTED: "Rejected",
};
const reportStatusToDb: Record<string, ReportStatus> = {
  Open: "OPEN",
  Investigating: "INVESTIGATING",
  Resolved: "RESOLVED",
  Dismissed: "DISMISSED",
};
const reportStatusFromDb: Record<ReportStatus, string> = {
  OPEN: "Open",
  INVESTIGATING: "Investigating",
  RESOLVED: "Resolved",
  DISMISSED: "Dismissed",
};
const reportReasonToDb: Record<string, ReportReason> = {
  "Suspected scam": "SUSPECTED_SCAM",
  "Incorrect information": "INCORRECT_INFORMATION",
  "Duplicate listing": "DUPLICATE_LISTING",
  "Inappropriate content": "INAPPROPRIATE_CONTENT",
  Other: "OTHER",
};
const reportReasonFromDb: Record<ReportReason, string> = {
  SUSPECTED_SCAM: "Suspected scam",
  INCORRECT_INFORMATION: "Incorrect information",
  DUPLICATE_LISTING: "Duplicate listing",
  INAPPROPRIATE_CONTENT: "Inappropriate content",
  OTHER: "Other",
};

const makeReference = (prefix: string) =>
  `${prefix}-${randomBytes(6).toString("hex").toUpperCase()}`;

export const listAdminUsers = async () => {
  const users = await getPrismaClient().user.findMany({
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      role: true,
      accountStatus: true,
      createdAt: true,
    },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });
  return users.map((user) => ({
    id: user.id,
    name: user.fullName,
    email: user.email,
    phone: user.phone ?? "",
    role: user.role === "ADMIN" ? "Admin" : user.role === "PROVIDER" ? "Property Owner" : "Customer",
    status: userStatusFromDb[user.accountStatus],
    joined: user.createdAt.toISOString(),
    initials: user.fullName.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join(""),
  }));
};

export const updateAdminUserStatus = async (
  adminId: string,
  userId: string,
  requestedStatus: string,
) => {
  if (adminId === userId) throw new AppError("You cannot change your own account status.", 400);
  const status = userStatusToDb[requestedStatus];
  if (!status) throw new AppError("Account status is invalid.", 400);
  const prisma = getPrismaClient();
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true, accountStatus: true, fullName: true },
  });
  if (!user || user.role === "ADMIN") {
    throw new AppError("User not found or administrator accounts cannot be changed.", 404);
  }
  if (user.accountStatus !== status) {
    await prisma.$transaction(async (transaction) => {
      await transaction.user.update({ where: { id: userId }, data: { accountStatus: status } });
      if (status !== "ACTIVE") {
        await transaction.userSession.deleteMany({ where: { userId } });
      }
    });
  }
  return { id: user.id, name: user.fullName, status: userStatusFromDb[status] };
};

export const submitVerification = async (
  providerId: string,
  propertyId: number,
  documents: string[],
) => {
  const prisma = getPrismaClient();
  const property = await prisma.property.findFirst({
    where: { id: propertyId, ownerId: providerId, status: { not: "Deleted" } },
    select: { id: true },
  });
  if (!property) throw new AppError("Property not found.", 404);
  const existing = await prisma.verification.findFirst({
    where: { providerId, propertyId, status: "PENDING" },
    select: { id: true },
  });
  if (existing) throw new AppError("A verification request is already pending for this property.", 409);

  const verification = await prisma.verification.create({
    data: {
      reference: makeReference("VER"),
      providerId,
      propertyId,
      documents,
    },
  });
  return { id: verification.id, reference: verification.reference, status: "Pending" };
};

export const listAdminVerifications = async () => {
  const verifications = await getPrismaClient().verification.findMany({
    include: {
      provider: { select: { fullName: true, email: true, phone: true } },
      property: {
        select: {
          title: true,
          type: true,
          location: true,
          owner: { select: { fullName: true, email: true, phone: true } },
        },
      },
    },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });
  return verifications.map((item) => {
    const owner = item.provider ?? item.property?.owner;
    return {
      id: item.id,
      propertyTitle: item.property?.title ?? "Property no longer available",
      location: item.property?.location ?? "",
      ownerName: owner?.fullName ?? "Account no longer available",
      ownerEmail: owner?.email ?? "",
      ownerPhone: owner?.phone ?? "",
      propertyType: item.property?.type ?? "",
      submittedDate: item.createdAt.toISOString(),
      status: verificationStatusFromDb[item.status],
      referenceNumber: item.reference,
      documents: item.documents,
      notes: item.notes,
    };
  });
};

export const decideVerification = async (
  id: string,
  statusText: string,
  notes?: string,
) => {
  const status = verificationStatusToDb[statusText];
  if (!status || status === "PENDING") throw new AppError("Verification decision is invalid.", 400);
  const result = await getPrismaClient().verification.updateMany({
    where: { id, status: "PENDING" },
    data: { status, ...(notes === undefined ? {} : { notes }) },
  });
  if (result.count !== 1) throw new AppError("Verification not found or already reviewed.", 404);
  return { id, status: verificationStatusFromDb[status], notes: notes ?? "" };
};

export const submitReport = async (
  reporterId: string,
  reasonText: string,
  description: string,
  propertyId: number,
) => {
  const prisma = getPrismaClient();
  const [property, reporter] = await Promise.all([
    prisma.property.findFirst({
      where: { id: propertyId, status: "Active" },
      select: { id: true, owner: { select: { fullName: true } } },
    }),
    prisma.user.findUnique({
      where: { id: reporterId },
      select: { fullName: true, email: true },
    }),
  ]);
  if (!property) throw new AppError("Active property not found.", 404);
  if (!reporter) throw new AppError("Authentication required.", 401);
  const reason = reportReasonToDb[reasonText];
  if (!reason) throw new AppError("Report reason is invalid.", 400);

  const report = await prisma.report.create({
    data: {
      reference: makeReference("RPT"),
      propertyId: property.id,
      reporterId,
      reporterName: reporter.fullName,
      reporterEmail: reporter.email,
      reportedUserName: property.owner?.fullName ?? "Unknown",
      reason,
      description,
    },
  });
  return { id: report.id, reference: report.reference, status: "Open" };
};

export const listAdminReports = async () => {
  const reports = await getPrismaClient().report.findMany({
    include: {
      property: { select: { title: true, location: true } },
    },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });
  return reports.map((report) => ({
    id: report.id,
    reference: report.reference,
    propertyTitle: report.property?.title ?? "Property no longer available",
    location: report.property?.location ?? "",
    reportedBy: report.reporterName,
    reporterEmail: report.reporterEmail,
    reportedUser: report.reportedUserName,
    reason: reportReasonFromDb[report.reason],
    description: report.description,
    submittedDate: report.createdAt.toISOString(),
    status: reportStatusFromDb[report.status],
    adminNote: report.adminNote,
  }));
};

export const updateAdminReport = async (
  id: string,
  statusText: string,
  adminNote?: string,
) => {
  const status = reportStatusToDb[statusText];
  if (!status) throw new AppError("Report status is invalid.", 400);
  const result = await getPrismaClient().report.updateMany({
    where: { id },
    data: { status, ...(adminNote === undefined ? {} : { adminNote }) },
  });
  if (result.count !== 1) throw new AppError("Report not found.", 404);
  return { id, status: reportStatusFromDb[status], adminNote: adminNote ?? "" };
};
