import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]/route";
import { transmuteGrade } from "@/lib/gradeEngine";

// GET: Fetch ONLY the logged-in user's semesters
export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;

    const semesters = await prisma.semester.findMany({
      where: { userId: userId }, // 🔒 Filter by the logged-in user's ID
      orderBy: { createdAt: "desc" },
      include: {
        subjects: true,
      },
    });

    const calculatedSemesters = semesters.map((semester) => {
      let totalWeightedGwa = 0;
      let totalUnitsWithGrades = 0;

      semester.subjects.forEach((sub: any) => {
        const units = (sub.lecUnits || 0) + (sub.labUnits || 0);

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
        gwa: liveGwa,
      };
    });

    return NextResponse.json(calculatedSemesters);
  } catch (error) {
    console.error("Failed to fetch semesters:", error);
    return NextResponse.json({ error: "Failed to fetch semesters" }, { status: 500 });
  }
}

// POST: Create a new semester linked to the logged-in user
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const body = await request.json();
    
    // 🌟 UPDATED: Extract the 3 new toggles from the incoming request body
    const { name, academicYear, college, hasMonthlies, hasShiftings, hasMidterms } = body;

    const newSemester = await prisma.semester.create({
      data: {
        name,
        academicYear,
        college,
        // 🌟 NEW: Save them to the database (fallback to false just in case)
        hasMonthlies: hasMonthlies || false,
        hasShiftings: hasShiftings || false,
        hasMidterms: hasMidterms || false,
        gwa: 0,
        userId: userId, // 🔗 Link the new semester to this user
      },
    });

    return NextResponse.json(newSemester, { status: 201 });
  } catch (error) {
    console.error("Failed to create semester:", error);
    return NextResponse.json({ error: "Failed to create semester" }, { status: 500 });
  }
}