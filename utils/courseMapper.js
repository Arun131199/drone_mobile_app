const RPC_NAME = /remote\s+pilot/i;
const RPC_CATEGORY = /remote\s+pilot|\brpc\b/i;

export const mapCourseToUI = (c) => ({
  id: c.id,
  courseId: c.courseId,
  courseName: c.courseName,
  primaryTitle: c.courseCategory || c.courseDuration || "",
  description: c.courseDescription,
  primaryImage: c.courseImage,
  cardImage: c.courseImage,
  price: c.coursePrice,
  tag: c.tag || "",
  initialAmount: c.initialAmount ?? null,
  combo: c.combo || null,
  // Booked with documents and an RPTO. The server decides; the names are for a server without this answer
  rpc: c.rpc ?? (!c.combo && (RPC_NAME.test(c.courseName || "") || RPC_CATEGORY.test(c.courseCategory || ""))),
  candidatesText: c.candidatesText || "",
  duration: c.courseDuration,
  students: c.enrolledCount || 0,
  ratings: 4.5,
  isFeatured: false,
  highlights: c.courseHighlights || [],
  whatYouLearn: c.courseLearnContent || [],
  courseSchedule: c.courseSchedule || [],
  help: "Have questions about this course? Contact our support team for assistance with enrollment, scheduling, or course content.",
  isEnrolled: c.enrolled,
  userProgressPercent: c.userProgressPercent,
  raw: c,
});

export const mapEnrollmentToUI = (e) => ({
  id: e.id,
  enrollmentId: e.enrollmentId,
  courseName: e.courseName,
  cardImg: e.courseImage,
  ratings: 4.5,
  student: { name: e.fullName },
  progress: e.progressPercent || 0,
  status: e.status,
  certificateUrl: e.certificateUrl,
  enrolledAt: e.enrolledAt,
  raw: e,
});