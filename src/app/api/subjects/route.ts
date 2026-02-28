import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { 
      code, 
      description, 
      lecUnits, 
      labUnits, 
      monthlies, 
      prelims, 
      finals, 
      semesterId 
    } = body;

    const newSubject = await prisma.subject.create({
      data: {
        code,
        description,
        lecUnits: parseFloat(lecUnits) || 0,
        labUnits: parseFloat(labUnits) || 0,
        monthlies: monthlies ? parseFloat(monthlies) : null,
        prelims: prelims ? parseFloat(prelims) : null,
        finals: finals ? parseFloat(finals) : null,
        semesterId,
      },
    });

    return NextResponse.json(newSubject, { status: 201 });
  } catch (error) {
    console.error("Failed to create subject:", error);
    return NextResponse.json({ error: "Failed to create subject" }, { status: 500 });
  }
}