import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { transmuteGrade } from "@/lib/gradeEngine"; // Bring in the math engine!

// GET: Fetch all semesters and dynamically calculate their GWAs
export async function GET() {
  try {
    const semesters = await prisma.semester.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        subjects: true, // We MUST include subjects to do the math!
      },
    });

    // Run the live GWA calculation before sending it to the frontend
    const calculatedSemesters = semesters.map((semester) => {
      let totalWeightedGwa = 0;
      let totalUnitsWithGrades = 0;

      semester.subjects.forEach((sub: any) => {
        const units = (sub.lecUnits || 0) + (sub.labUnits || 0);

        // Only compute if there's an actual final rating saved
        if (sub.finalRating && sub.finalRating > 0) {
          const passingRaw = sub.gradeData?.passingRaw || 50;
          const transmuted = transmuteGrade(sub.finalRating, passingRaw);
          
          if (transmuted && transmuted.gwa) {
             totalWeightedGwa += parseFloat(transmuted.gwa) * units;
             totalUnitsWithGrades += units;
          }
        }
      });

      const liveGwa = totalUnitsWithGrades > 0 
        ? parseFloat((totalWeightedGwa / totalUnitsWithGrades).toFixed(3))
        : 0;

      return {
        ...semester,
        gwa: liveGwa, // Override the DB's static 0 with the real-time calculation
      };
    });

    return NextResponse.json(calculatedSemesters);
  } catch (error) {
    console.error("Failed to fetch semesters:", error);
    return NextResponse.json({ error: "Failed to fetch semesters" }, { status: 500 });
  }
}

// POST: Create a new semester in the database
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, academicYear, college } = body;

    const newSemester = await prisma.semester.create({
      data: {
        name,
        academicYear,
        college,
        gwa: 0, // Still starts at 0, but our GET route will handle the math later
      },
    });

    return NextResponse.json(newSemester, { status: 201 });
  } catch (error) {
    console.error("Failed to create semester:", error);
    return NextResponse.json({ error: "Failed to create semester" }, { status: 500 });
  }
}