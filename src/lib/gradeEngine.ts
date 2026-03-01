// 1. Calculate Component Percentage (e.g., Quizzes: 15/20 + 18/20 = 33/40 = 82.5%)
export function computeComponentPercentage(items: any[]): number {
  if (!items || items.length === 0) return 0;
  
  let totalScore = 0;
  let totalMax = 0;
  
  items.forEach(item => {
    const score = parseFloat(item.score);
    const maxScore = parseFloat(item.maxScore);
    
    // Only count items that actually have valid numbers typed in
    if (!isNaN(score) && !isNaN(maxScore) && maxScore > 0) {
      totalScore += score;
      totalMax += maxScore;
    }
  });
  
  if (totalMax === 0) return 0;
  return (totalScore / totalMax) * 100;
}

// 2. Calculate Period Grade (e.g., Prelims = 40% Quizzes + 60% Exams)
export function computePeriodGrade(components: any[]): number {
  if (!components || components.length === 0) return 0;
  
  let periodGrade = 0;
  components.forEach(comp => {
    const compPercentage = computeComponentPercentage(comp.items);
    periodGrade += compPercentage * (comp.weight || 0);
  });
  
  return periodGrade;
}

// 3. Compute Final Raw Rating based on the Syllabus Mode (Periodic vs Cumulative)
export function computeSubjectFinalRating(subjectData: any): number {
  if (!subjectData || !subjectData.periods) return 0;
  let finalRating = 0;

  if (subjectData.gradingMode === "CUMULATIVE") {
    // ENGINEERING MODE: Sum up (Component % * Component Weight) across all periods
    subjectData.periods.forEach((period: any) => {
      period.components.forEach((comp: any) => {
         const compPercentage = computeComponentPercentage(comp.items);
         finalRating += compPercentage * (comp.weight || 0);
      });
    });
  } else {
    // PRE-MED / STANDARD MODE: (Period Grade * Period Weight) + (Period Grade * Period Weight)
    subjectData.periods.forEach((period: any) => {
      const pGrade = computePeriodGrade(period.components);
      finalRating += pGrade * (period.weight || 0);
    });
  }

  return finalRating;
}

// 4. UST Transmutation Engine with Dynamic Base (Base 50, 60, or 65)
export function transmuteGrade(rawGrade: number, passingRaw: number = 50): { gwa: string, status: string } | null {
  if (rawGrade <= 0) return null;

  let transmuted = 0;
  if (rawGrade >= 100) {
    transmuted = 100;
  } else if (rawGrade < passingRaw) {
    return { gwa: "5.00", status: "FAILED" }; 
  } else {
    // Universal Formula: 25 * [(Raw - Base) / (100 - Base)] + 75
    transmuted = 25 * ((rawGrade - passingRaw) / (100 - passingRaw)) + 75;
  }

  // Map to UST Scale
  // 1.00 = 96-100 | 1.25 = 94-95 | 1.50 = 92-93 | 1.75 = 89-91
  // 2.00 = 87-88  | 2.25 = 84-86 | 2.50 = 82-83 | 2.75 = 79-81 | 3.00 = 75-78
  if (transmuted >= 96) return { gwa: "1.00", status: "EXCELLENT" };
  if (transmuted >= 94) return { gwa: "1.25", status: "VERY GOOD" };
  if (transmuted >= 92) return { gwa: "1.50", status: "VERY GOOD" };
  if (transmuted >= 89) return { gwa: "1.75", status: "GOOD" };
  if (transmuted >= 87) return { gwa: "2.00", status: "GOOD" };
  if (transmuted >= 84) return { gwa: "2.25", status: "GOOD" };
  if (transmuted >= 82) return { gwa: "2.50", status: "FAIR" };
  if (transmuted >= 79) return { gwa: "2.75", status: "FAIR" };
  if (transmuted >= 75) return { gwa: "3.00", status: "PASSED" };
  
  return { gwa: "5.00", status: "FAILED" };
}

// 5. Reverse Math for the Simulator (Target Grade -> Required Raw Score)
export function getMinRequiredRawRating(targetGwa: string, passingRaw: number = 50): number {
  const gwa = parseFloat(targetGwa);
  if (isNaN(gwa)) return 0;
  
  let targetTransmuted = 0;
  if (gwa <= 1.00) targetTransmuted = 96;
  else if (gwa <= 1.25) targetTransmuted = 94;
  else if (gwa <= 1.50) targetTransmuted = 92;
  else if (gwa <= 1.75) targetTransmuted = 89;
  else if (gwa <= 2.00) targetTransmuted = 87;
  else if (gwa <= 2.25) targetTransmuted = 84;
  else if (gwa <= 2.50) targetTransmuted = 82;
  else if (gwa <= 2.75) targetTransmuted = 79;
  else if (gwa <= 3.00) targetTransmuted = 75;
  else return 0;

  // Reverse Formula: Required Raw = [(T - 75) / 25] * (100 - Base) + Base
  return ((targetTransmuted - 75) / 25) * (100 - passingRaw) + passingRaw;
}