import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// 1. GET: Fetches the subject when the page loads
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const subject = await prisma.subject.findUnique({
      where: { id },
      include: { 
        semester: true // We need this to check hasMonthlies and hasShiftings!
      },
    });

    if (!subject) {
      return NextResponse.json({ error: "Subject not found" }, { status: 404 });
    }

    return NextResponse.json(subject);
  } catch (error: any) {
    console.error("Fetch Subject Error:", error.message);
    return NextResponse.json({ error: "Failed to fetch subject" }, { status: 500 });
  }
}

// 2. PATCH: Saves the grades when you click the save button!
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    
    // Destructure exactly what we sent from the frontend payload
    const { gradeData, prelims, finals, firstShift, secondShift, finalRating } = body;

    // Update the database!
    const updatedSubject = await prisma.subject.update({
      where: { id },
      data: {
        gradeData,      // Saves the complex JSON tree (Quizzes, weights, etc)
        prelims,        // Saves numeric Prelim grade
        finals,         // Saves numeric Final grade
        firstShift,     // Saves numeric 1st Shift (if Pre-Med)
        secondShift,    // Saves numeric 2nd Shift (if Pre-Med)
        finalRating,    // Saves the calculated final percentage
      },
    });

    return NextResponse.json(updatedSubject);
  } catch (error: any) {
    console.error("Save Subject Error:", error.message);
    return NextResponse.json({ error: "Failed to save grades" }, { status: 500 });
  }
}

// 3. DELETE: Permanently remove the subject from the database
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    await prisma.subject.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Subject deleted successfully" });
  } catch (error: any) {
    console.error("Delete Subject Error:", error.message);
    return NextResponse.json({ error: "Failed to delete subject" }, { status: 500 });
  }
}