import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { db } from "./client.js";
import {
  activityEvents,
  courses,
  enrollments,
  lessonProgress,
  lessons,
  recommendations,
  users
} from "./schema.js";

const daysAgo = (days: number, hour = 10) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hour, 0, 0, 0);
  return date;
};

const daysFromNow = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(18, 0, 0, 0);
  return date;
};

const main = async () => {
  const passwordHash = await bcrypt.hash("password123", 10);

  const mentorId = randomUUID();
  const zaraId = randomUUID();
  const mayaId = randomUUID();
  const arjunId = randomUUID();

  const algebraId = randomUUID();
  const writingId = randomUUID();
  const pythonId = randomUUID();
  const historyId = randomUUID();

  const lessonIds = {
    algebraVariables: randomUUID(),
    algebraEquations: randomUUID(),
    algebraGraphs: randomUUID(),
    algebraSystems: randomUUID(),
    writingThesis: randomUUID(),
    writingEvidence: randomUUID(),
    writingRevision: randomUUID(),
    writingCitation: randomUUID(),
    pythonSyntax: randomUUID(),
    pythonControlFlow: randomUUID(),
    pythonFunctions: randomUUID(),
    pythonData: randomUUID(),
    historySources: randomUUID(),
    historyTimeline: randomUUID(),
    historyArgument: randomUUID(),
    historyPresentation: randomUUID()
  };

  await db.delete(recommendations);
  await db.delete(activityEvents);
  await db.delete(lessonProgress);
  await db.delete(enrollments);
  await db.delete(lessons);
  await db.delete(courses);
  await db.delete(users);

  await db.insert(users).values([
    {
      id: mentorId,
      name: "Nadia Mentor",
      email: "mentor@progress.local",
      passwordHash,
      role: "mentor"
    },
    {
      id: zaraId,
      name: "Zara Khan",
      email: "student@progress.local",
      passwordHash,
      role: "student"
    },
    {
      id: mayaId,
      name: "Maya Chen",
      email: "maya@progress.local",
      passwordHash,
      role: "student"
    },
    {
      id: arjunId,
      name: "Arjun Patel",
      email: "arjun@progress.local",
      passwordHash,
      role: "student"
    }
  ]);

  await db.insert(courses).values([
    {
      id: algebraId,
      title: "Algebra Essentials",
      description: "Core algebra skills: variables, equations, graphs, and systems.",
      level: "Grade 9",
      color: "#2563eb",
      estimatedHours: 10
    },
    {
      id: writingId,
      title: "Scientific Writing",
      description: "Build structured explanations using claims, evidence, citations, and revision.",
      level: "Grade 10",
      color: "#16a34a",
      estimatedHours: 8
    },
    {
      id: pythonId,
      title: "Intro to Python",
      description: "Programming fundamentals with variables, control flow, functions, and data collections.",
      level: "Beginner",
      color: "#7c3aed",
      estimatedHours: 12
    },
    {
      id: historyId,
      title: "History Lab",
      description: "Source analysis, timelines, argument construction, and presentation practice.",
      level: "Grade 9",
      color: "#f97316",
      estimatedHours: 7
    }
  ]);

  await db.insert(lessons).values([
    {
      id: lessonIds.algebraVariables,
      courseId: algebraId,
      title: "Variables and expressions",
      content: "Translate written relationships into variables and evaluate expressions with substitution.",
      durationMinutes: 35,
      orderIndex: 1
    },
    {
      id: lessonIds.algebraEquations,
      courseId: algebraId,
      title: "Solving one-step equations",
      content: "Use inverse operations to solve equations and verify answers.",
      durationMinutes: 40,
      orderIndex: 2
    },
    {
      id: lessonIds.algebraGraphs,
      courseId: algebraId,
      title: "Graphing linear patterns",
      content: "Connect tables, equations, and coordinate graphs for linear patterns.",
      durationMinutes: 45,
      orderIndex: 3
    },
    {
      id: lessonIds.algebraSystems,
      courseId: algebraId,
      title: "Systems of equations",
      content: "Compare substitution and elimination methods for solving systems.",
      durationMinutes: 50,
      orderIndex: 4
    },
    {
      id: lessonIds.writingThesis,
      courseId: writingId,
      title: "Writing a clear claim",
      content: "Turn an observation into a focused claim that can be supported with evidence.",
      durationMinutes: 30,
      orderIndex: 1
    },
    {
      id: lessonIds.writingEvidence,
      courseId: writingId,
      title: "Using evidence",
      content: "Select precise evidence and explain how it supports a claim.",
      durationMinutes: 35,
      orderIndex: 2
    },
    {
      id: lessonIds.writingRevision,
      courseId: writingId,
      title: "Revision checklist",
      content: "Revise for structure, clarity, source integration, and sentence flow.",
      durationMinutes: 40,
      orderIndex: 3
    },
    {
      id: lessonIds.writingCitation,
      courseId: writingId,
      title: "Citation basics",
      content: "Use consistent citations and avoid accidental plagiarism.",
      durationMinutes: 25,
      orderIndex: 4
    },
    {
      id: lessonIds.pythonSyntax,
      courseId: pythonId,
      title: "Syntax and variables",
      content: "Write basic Python statements, assign variables, and print output.",
      durationMinutes: 40,
      orderIndex: 1
    },
    {
      id: lessonIds.pythonControlFlow,
      courseId: pythonId,
      title: "Control flow",
      content: "Use if statements and loops to control program behavior.",
      durationMinutes: 50,
      orderIndex: 2
    },
    {
      id: lessonIds.pythonFunctions,
      courseId: pythonId,
      title: "Functions",
      content: "Break programs into reusable functions with parameters and return values.",
      durationMinutes: 45,
      orderIndex: 3
    },
    {
      id: lessonIds.pythonData,
      courseId: pythonId,
      title: "Lists and dictionaries",
      content: "Represent structured data with lists and dictionaries.",
      durationMinutes: 55,
      orderIndex: 4
    },
    {
      id: lessonIds.historySources,
      courseId: historyId,
      title: "Primary source reading",
      content: "Identify author, audience, purpose, and context in primary sources.",
      durationMinutes: 35,
      orderIndex: 1
    },
    {
      id: lessonIds.historyTimeline,
      courseId: historyId,
      title: "Building timelines",
      content: "Sequence events and explain cause-and-effect relationships.",
      durationMinutes: 30,
      orderIndex: 2
    },
    {
      id: lessonIds.historyArgument,
      courseId: historyId,
      title: "Historical argument",
      content: "Craft a defensible argument using source evidence.",
      durationMinutes: 45,
      orderIndex: 3
    },
    {
      id: lessonIds.historyPresentation,
      courseId: historyId,
      title: "Mini presentation",
      content: "Present historical findings with a claim, evidence, and reflection.",
      durationMinutes: 40,
      orderIndex: 4
    }
  ]);

  await db.insert(enrollments).values([
    { studentId: zaraId, mentorId, courseId: algebraId, targetCompletionDate: daysFromNow(21) },
    { studentId: zaraId, mentorId, courseId: writingId, targetCompletionDate: daysFromNow(30) },
    { studentId: zaraId, mentorId, courseId: pythonId, targetCompletionDate: daysFromNow(45) },
    { studentId: zaraId, mentorId, courseId: historyId, targetCompletionDate: daysFromNow(24) },
    { studentId: mayaId, mentorId, courseId: algebraId, targetCompletionDate: daysFromNow(10) },
    { studentId: mayaId, mentorId, courseId: pythonId, targetCompletionDate: daysFromNow(18) },
    { studentId: arjunId, mentorId, courseId: algebraId, targetCompletionDate: daysFromNow(28) },
    { studentId: arjunId, mentorId, courseId: writingId, targetCompletionDate: daysFromNow(36) }
  ]);

  await db.insert(lessonProgress).values([
    {
      studentId: zaraId,
      lessonId: lessonIds.algebraVariables,
      status: "completed",
      timeSpentMinutes: 45,
      completedAt: daysAgo(13),
      lastActivityAt: daysAgo(13)
    },
    {
      studentId: zaraId,
      lessonId: lessonIds.algebraEquations,
      status: "completed",
      timeSpentMinutes: 55,
      completedAt: daysAgo(10),
      lastActivityAt: daysAgo(10)
    },
    {
      studentId: zaraId,
      lessonId: lessonIds.algebraGraphs,
      status: "completed",
      timeSpentMinutes: 52,
      completedAt: daysAgo(5),
      lastActivityAt: daysAgo(5)
    },
    {
      studentId: zaraId,
      lessonId: lessonIds.algebraSystems,
      status: "in_progress",
      timeSpentMinutes: 20,
      lastActivityAt: daysAgo(1)
    },
    {
      studentId: zaraId,
      lessonId: lessonIds.writingThesis,
      status: "completed",
      timeSpentMinutes: 35,
      completedAt: daysAgo(12),
      lastActivityAt: daysAgo(12)
    },
    {
      studentId: zaraId,
      lessonId: lessonIds.writingEvidence,
      status: "completed",
      timeSpentMinutes: 48,
      completedAt: daysAgo(8),
      lastActivityAt: daysAgo(8)
    },
    {
      studentId: zaraId,
      lessonId: lessonIds.pythonSyntax,
      status: "completed",
      timeSpentMinutes: 60,
      completedAt: daysAgo(4),
      lastActivityAt: daysAgo(4)
    },
    {
      studentId: mayaId,
      lessonId: lessonIds.algebraVariables,
      status: "completed",
      timeSpentMinutes: 40,
      completedAt: daysAgo(12),
      lastActivityAt: daysAgo(12)
    },
    {
      studentId: mayaId,
      lessonId: lessonIds.algebraEquations,
      status: "completed",
      timeSpentMinutes: 42,
      completedAt: daysAgo(9),
      lastActivityAt: daysAgo(9)
    },
    {
      studentId: mayaId,
      lessonId: lessonIds.algebraGraphs,
      status: "completed",
      timeSpentMinutes: 50,
      completedAt: daysAgo(6),
      lastActivityAt: daysAgo(6)
    },
    {
      studentId: mayaId,
      lessonId: lessonIds.algebraSystems,
      status: "completed",
      timeSpentMinutes: 55,
      completedAt: daysAgo(2),
      lastActivityAt: daysAgo(2)
    },
    {
      studentId: mayaId,
      lessonId: lessonIds.pythonSyntax,
      status: "completed",
      timeSpentMinutes: 45,
      completedAt: daysAgo(11),
      lastActivityAt: daysAgo(11)
    },
    {
      studentId: mayaId,
      lessonId: lessonIds.pythonControlFlow,
      status: "completed",
      timeSpentMinutes: 58,
      completedAt: daysAgo(7),
      lastActivityAt: daysAgo(7)
    },
    {
      studentId: mayaId,
      lessonId: lessonIds.pythonFunctions,
      status: "in_progress",
      timeSpentMinutes: 25,
      lastActivityAt: daysAgo(1)
    },
    {
      studentId: arjunId,
      lessonId: lessonIds.algebraVariables,
      status: "in_progress",
      timeSpentMinutes: 25,
      lastActivityAt: daysAgo(6)
    },
    {
      studentId: arjunId,
      lessonId: lessonIds.writingThesis,
      status: "completed",
      timeSpentMinutes: 32,
      completedAt: daysAgo(14),
      lastActivityAt: daysAgo(14)
    }
  ]);

  await db.insert(activityEvents).values([
    { studentId: zaraId, courseId: algebraId, lessonId: lessonIds.algebraVariables, eventType: "lesson_completed", timeSpentMinutes: 45, occurredAt: daysAgo(13), metadata: { score: 86 } },
    { studentId: zaraId, courseId: writingId, lessonId: lessonIds.writingThesis, eventType: "lesson_completed", timeSpentMinutes: 35, occurredAt: daysAgo(12), metadata: { rubric: "claim clarity" } },
    { studentId: zaraId, courseId: algebraId, lessonId: lessonIds.algebraEquations, eventType: "lesson_completed", timeSpentMinutes: 55, occurredAt: daysAgo(10), metadata: { score: 90 } },
    { studentId: zaraId, courseId: writingId, lessonId: lessonIds.writingEvidence, eventType: "lesson_completed", timeSpentMinutes: 48, occurredAt: daysAgo(8), metadata: { draft: "lab report" } },
    { studentId: zaraId, courseId: algebraId, lessonId: lessonIds.algebraGraphs, eventType: "lesson_completed", timeSpentMinutes: 52, occurredAt: daysAgo(5), metadata: { score: 82 } },
    { studentId: zaraId, courseId: pythonId, lessonId: lessonIds.pythonSyntax, eventType: "lesson_completed", timeSpentMinutes: 60, occurredAt: daysAgo(4), metadata: { exercise: "temperature converter" } },
    { studentId: zaraId, courseId: algebraId, lessonId: lessonIds.algebraSystems, eventType: "lesson_started", timeSpentMinutes: 20, occurredAt: daysAgo(1), metadata: { focus: "substitution" } },
    { studentId: mayaId, courseId: algebraId, lessonId: lessonIds.algebraSystems, eventType: "lesson_completed", timeSpentMinutes: 55, occurredAt: daysAgo(2), metadata: { score: 94 } },
    { studentId: mayaId, courseId: pythonId, lessonId: lessonIds.pythonFunctions, eventType: "study_session", timeSpentMinutes: 25, occurredAt: daysAgo(1), metadata: { notes: "return values" } },
    { studentId: arjunId, courseId: algebraId, lessonId: lessonIds.algebraVariables, eventType: "lesson_started", timeSpentMinutes: 25, occurredAt: daysAgo(6), metadata: { focus: "substitution" } },
    { studentId: arjunId, courseId: writingId, lessonId: lessonIds.writingThesis, eventType: "lesson_completed", timeSpentMinutes: 32, occurredAt: daysAgo(14), metadata: { rubric: "claim clarity" } }
  ]);

  await db.insert(recommendations).values([
    {
      studentId: zaraId,
      courseId: algebraId,
      lessonId: lessonIds.algebraSystems,
      title: "Practice substitution before the systems quiz",
      reason: "Recent graphing work is complete, so systems of equations is the next high-impact lesson.",
      priority: "high"
    },
    {
      studentId: zaraId,
      courseId: writingId,
      lessonId: lessonIds.writingRevision,
      title: "Revise the evidence paragraph",
      reason: "The writing course is halfway complete. Revision practice will unlock the next assignment.",
      priority: "medium"
    },
    {
      studentId: mayaId,
      courseId: pythonId,
      lessonId: lessonIds.pythonFunctions,
      title: "Finish function return-value practice",
      reason: "Maya is close to completing the Python functions lesson.",
      priority: "medium"
    },
    {
      studentId: arjunId,
      courseId: algebraId,
      lessonId: lessonIds.algebraVariables,
      title: "Schedule a short algebra check-in",
      reason: "Arjun has not completed the first algebra lesson yet and may need mentor support.",
      priority: "high"
    }
  ]);

  console.log("Seed completed.");
  console.log("Demo accounts:");
  console.log("  Student: student@progress.local / password123");
  console.log("  Mentor:  mentor@progress.local / password123");
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
