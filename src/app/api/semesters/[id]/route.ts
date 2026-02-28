import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";


// Add this above your DELETE function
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
    const { name, academicYear, college, hasMonthlies, hasShiftings } = body;

    const updatedSemester = await prisma.semester.update({
      where: { id: id },
      data: {
        name,
        academicYear,
        college,
        hasMonthlies,
        hasShiftings, // Save the new shifting toggle state
      },
    });

    return NextResponse.json(updatedSemester);
  } catch (error: any) {
    console.error("Update Error:", error.message);
    return NextResponse.json({ error: "Failed to update semester" }, { status: 500 });
  }
}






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