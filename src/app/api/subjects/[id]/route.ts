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

// 2. PATCH: Saves the grades AND Quick Edits!
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    
    // 🌟 UPDATED: Added monthlies to the destructured body!
    const { 
      code, 
      description, 
      lecUnits, 
      labUnits,
      gradeData, 
      monthlies, // 🌟 NEW
      prelims, 
      midterms,
      finals, 
      firstShift, 
      secondShift, 
      finalRating 
    } = body;

    // 🌟 UPDATED: Added monthlies to the save query!
    const updatedSubject = await prisma.subject.update({
      where: { id },
      data: {
        ...(code !== undefined && { code }),
        ...(description !== undefined && { description }),
        ...(lecUnits !== undefined && { lecUnits }),
        ...(labUnits !== undefined && { labUnits }),
        ...(gradeData !== undefined && { gradeData }),
        ...(monthlies !== undefined && { monthlies }), // 🌟 NEW: Saves monthlies
        ...(prelims !== undefined && { prelims }),
        ...(midterms !== undefined && { midterms }),
        ...(firstShift !== undefined && { firstShift }),
        ...(secondShift !== undefined && { secondShift }),
        ...(finals !== undefined && { finals }),
        ...(finalRating !== undefined && { finalRating }),
      },
    });

    return NextResponse.json(updatedSubject);
  } catch (error: any) {
    console.error("Save Subject Error:", error.message);
    return NextResponse.json({ error: "Failed to update subject" }, { status: 500 });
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