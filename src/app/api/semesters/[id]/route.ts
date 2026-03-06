import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";


// GET: Fetch semester details and subjects
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }  > }
) {
  try {
    const { id } = await params;

    const semester = await prisma.semester.findUnique({
      where: { id: id },
      include: { 
        subjects: true // This tells Prisma to fetch the subjects inside this term too!
      },
    });

    if (!semester) {
      return NextResponse.json({ error: "Semester not found" }, { status: 404 });
    }

    return NextResponse.json(semester);
  } catch (error: any) {
    console.error("Fetch Error:", error.message);
    return NextResponse.json({ error: "Failed to fetch semester" }, { status: 500 });
  }
}


// PATCH: Update existing semester details
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    
    // 🌟 FIXED: Added hasMidterms right here so the server knows it exists!
    const { name, academicYear, college, hasMonthlies, hasShiftings, hasMidterms } = body;

    const updatedSemester = await prisma.semester.update({
      where: { id: id },
      data: {
        name,
        academicYear,
        college,
        hasMonthlies,
        hasShiftings, 
        hasMidterms, // Now it maps perfectly into the database
      },
    });

    return NextResponse.json(updatedSemester);
  } catch (error: any) {
    console.error("Update Error:", error.message);
    return NextResponse.json({ error: "Failed to update semester" }, { status: 500 });
  }
}


// DELETE: Remove a semester
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Log this to your VS Code terminal to verify the ID is hitting the server
    console.log("Deleting Semester ID:", id);

    await prisma.semester.delete({
      where: { id: id },
    });

    return NextResponse.json({ message: "Deleted successfully" });
  } catch (error: any) {
    console.error("Delete Error:", error.message);
    return NextResponse.json(
      { error: "Failed to delete", details: error.message }, 
      { status: 500 }
    );
  }
}