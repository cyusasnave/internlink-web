export type Role = "STUDENT" | "COMPANY" | "COORDINATOR" | "SUPER_ADMIN";
export type VerificationStatus = "PENDING" | "VERIFIED" | "REJECTED";
export type WorkMode = "ONSITE" | "REMOTE" | "HYBRID";
export type InternshipStatus = "OPEN" | "CLOSED";
export type ApplicationStatus = "SUBMITTED" | "UNDER_REVIEW" | "INTERVIEW" | "ACCEPTED" | "DECLINED" | "WITHDRAWN";
export type Audience = "ALL" | "STUDENTS" | "COMPANIES";

export interface Account {
  id: number;
  email: string;
  fullName: string;
  role: Role;
  locale: "en" | "fr";
  emailVerified: boolean;
  emailNotifications: boolean;
  createdAt: string;
  companyStatus: VerificationStatus | null;
  profileCompletion: number | null;
}

export interface AuthResponse {
  token: string;
  expiresIn: number;
  user: Account;
}

export interface Page<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface Meta {
  districts: string[];
  departments: string[];
  skills: string[];
  industries: string[];
  school: string;
}

export interface CompanyBrief {
  id: number;
  name: string;
  verified: boolean;
  verificationStatus: VerificationStatus;
  logoUrl: string | null;
  district: string | null;
  industry: string | null;
  website: string | null;
}

export interface InternshipSummary {
  id: number;
  title: string;
  company: CompanyBrief;
  district: string;
  workMode: WorkMode;
  durationMonths: number;
  paid: boolean;
  stipendRwf: number | null;
  slots: number;
  deadline: string;
  status: InternshipStatus;
  skills: string[];
  createdAt: string;
  acceptingApplications: boolean;
  inList: boolean;
  saved: boolean;
  applied: boolean;
  applicantCount: number | null;
  matchScore: number | null;
}

export interface InternshipDetail {
  summary: InternshipSummary;
  description: string;
  responsibilities: string | null;
  requirements: string | null;
  startDate: string | null;
  companyDescription: string | null;
  myApplicationId: number | null;
}

export interface InternshipRequest {
  title: string;
  description: string;
  responsibilities: string;
  requirements: string;
  district: string;
  workMode: WorkMode;
  durationMonths: number;
  paid: boolean;
  stipendRwf: number | null;
  slots: number;
  deadline: string;
  startDate: string | null;
  skills: string[];
}

export interface StudentProfile {
  id: number;
  userId: number;
  fullName: string;
  email: string;
  studentNumber: string;
  school: string;
  phone: string | null;
  gender: string | null;
  dateOfBirth: string | null;
  district: string | null;
  department: string | null;
  yearOfStudy: number | null;
  bio: string | null;
  linkedinUrl: string | null;
  githubUrl: string | null;
  skills: string[];
  hasCv: boolean;
  cvName: string | null;
  cvUploadedAt: string | null;
  completion: number;
  readyToApply: boolean;
  updatedAt: string;
}

export interface StudentBrief {
  id: number;
  userId: number;
  fullName: string;
  email: string;
  studentNumber: string;
  department: string | null;
  yearOfStudy: number | null;
  district: string | null;
  skills: string[];
  hasCv: boolean;
  completion: number;
}

export interface InternshipBrief {
  id: number;
  title: string;
  company: CompanyBrief;
  district: string;
  deadline: string;
}

export interface ApplicationSummary {
  id: number;
  status: ApplicationStatus;
  internship: InternshipBrief;
  student: StudentBrief | null;
  shortlisted: boolean;
  interviewAt: string | null;
  interviewLocation: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ApplicationEvent {
  status: ApplicationStatus;
  note: string | null;
  at: string;
}

export interface ApplicationDetail {
  id: number;
  status: ApplicationStatus;
  previousStatus: ApplicationStatus | null;
  internship: InternshipSummary;
  student: StudentProfile;
  coverNote: string | null;
  shortlisted: boolean;
  interviewAt: string | null;
  interviewLocation: string | null;
  interviewNote: string | null;
  decisionNote: string | null;
  events: ApplicationEvent[];
  canWithdraw: boolean;
  canUndoWithdraw: boolean;
  messageCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Announcement {
  id: number;
  title: string;
  body: string | null;
  audience: Audience;
  active: boolean;
  expiresAt: string | null;
  createdAt: string;
  createdByName: string | null;
}

export interface StudentDashboard {
  fullName: string;
  profileCompletion: number;
  readyToApply: boolean;
  inList: number;
  applicationCounts: Record<ApplicationStatus, number>;
  recommended: InternshipSummary[];
  recent: ApplicationSummary[];
  announcements: Announcement[];
  unreadMessages: number;
}

export interface CompanyProfile {
  id: number;
  name: string;
  description: string | null;
  website: string | null;
  industry: string | null;
  district: string | null;
  address: string | null;
  phone: string | null;
  registrationNumber: string | null;
  logoUrl: string | null;
  verificationStatus: VerificationStatus;
  verificationNote: string | null;
  verifiedAt: string | null;
  userId: number;
  contactName: string;
  contactEmail: string;
  createdAt: string;
  internshipCount: number;
}

export interface CompanyDashboard {
  companyName: string;
  verificationStatus: VerificationStatus;
  verificationNote: string | null;
  openInternships: number;
  totalApplicants: number;
  newApplicants: number;
  upcomingInterviews: number;
  accepted: number;
  recent: ApplicationSummary[];
  announcements: Announcement[];
  unreadMessages: number;
}

export interface Notification {
  id: number;
  type: string;
  data: Record<string, string>;
  link: string | null;
  read: boolean;
  createdAt: string;
}

export interface ChatMessage {
  id: number;
  applicationId: number;
  senderId: number;
  senderName: string;
  body: string;
  createdAt: string;
  readAt: string | null;
}

export interface Thread {
  applicationId: number;
  internshipTitle: string;
  companyName: string;
  studentName: string;
  counterpartName: string;
  status: ApplicationStatus;
  lastMessage: ChatMessage | null;
  unread: number;
}

export interface NameCount {
  name: string;
  count: number;
}

export interface ManageStats {
  students: number;
  companies: number;
  verifiedCompanies: number;
  pendingCompanies: number;
  openInternships: number;
  totalInternships: number;
  applications: number;
  applicationsByStatus: Record<ApplicationStatus, number>;
  placements: number;
  topSkills: NameCount[];
  placementsByDepartment: NameCount[];
  coordinators: number;
  admins: number;
}

export interface PublicStats {
  students: number;
  companies: number;
  openInternships: number;
  placements: number;
}

export interface UserRow {
  id: number;
  email: string;
  fullName: string;
  role: Role;
  enabled: boolean;
  emailVerified: boolean;
  createdAt: string;
  lastLoginAt: string | null;
}

export interface AuditRow {
  id: number;
  actorName: string | null;
  actorEmail: string | null;
  action: string;
  targetType: string | null;
  targetId: number | null;
  details: string | null;
  createdAt: string;
}

export interface SendListResponse {
  sent: number;
  applications: ApplicationSummary[];
  skipped: string[];
}
