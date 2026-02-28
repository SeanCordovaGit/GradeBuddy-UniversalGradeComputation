// 1. Used by the Dashboard and Semester pages
export const mockSemesters = [
  {
    id: "sem-1",
    name: "2nd Term",
    academicYear: "2025-2026",
    college: "COLLEGE OF INFORMATION AND COMPUTING SCIENCES - COMPUTER SCIENCE",
    gwa: 0, 
    status: "",
  }
];

// 2. Used by the Semester Details page to list all subjects
export const mockSubjects = [
  { id: "sub-1", semesterId: "sem-1", code: "ICS26012", description: "OPERATING SYSTEMS", lecUnits: 3, labUnits: 0, prelims: null, finals: null },
  { id: "sub-2", semesterId: "sem-1", code: "ICS26013", description: "SOFTWARE ENGINEERING II", lecUnits: 3, labUnits: 0, prelims: null, finals: null },
  { id: "sub-3", semesterId: "sem-1", code: "CS 26112", description: "THESIS I", lecUnits: 0, labUnits: 2, prelims: null, finals: null },
  { id: "sub-4", semesterId: "sem-1", code: "ICS26014", description: "DATA COMMUNICATIONS & NETWORKING I", lecUnits: 3, labUnits: 0, prelims: null, finals: null },
  { id: "sub-5", semesterId: "sem-1", code: "CS 26113", description: "OPERATIONS RESEARCH FOR COMPUTING SCIENCES", lecUnits: 3, labUnits: 0, prelims: null, finals: null },
  { id: "sub-6", semesterId: "sem-1", code: "CS ELEC 2C", description: "MACHINE LEARNING", lecUnits: 2, labUnits: 1, prelims: null, finals: null },
  { id: "sub-7", semesterId: "sem-1", code: "FIL", description: "PANIMULANG PAGSASALIN", lecUnits: 3, labUnits: 0, prelims: null, finals: null }
];

// 3. Used by the Subject Input page for dynamic grade computation
export const mockSubjectComponents = {
  id: "sub-1",
  code: "ICS26012",
  description: "OPERATING SYSTEMS",
  units: 3,
  periods: [
    {
      name: "Prelims",
      weight: 0.5,
      components: [
        { 
          id: "p-c1", 
          name: "Class Standing (Seatworks/Recitation)", 
          weight: 0.2, // 20%
          items: [
            { id: "cs-1", name: "Seatwork 1", score: "", maxScore: "20" }
          ] 
        },
        { 
          id: "p-c2", 
          name: "Quizzes", 
          weight: 0.3, // 30%
          items: [
            { id: "q-1", name: "Quiz 1", score: "", maxScore: "50" },
            { id: "q-2", name: "Quiz 2", score: "", maxScore: "50" }
          ] 
        },
        { 
          id: "p-c3", 
          name: "Prelim Exam", 
          weight: 0.5, // 50%
          items: [
            { id: "pe-1", name: "Exam", score: "", maxScore: "100" }
          ] 
        },
      ]
    },
    {
      name: "Finals",
      weight: 0.5,
      components: [
        { 
          id: "f-c1", 
          name: "Class Standing", 
          weight: 0.2, 
          items: [] 
        },
        { 
          id: "f-c2", 
          name: "Quizzes", 
          weight: 0.3, 
          items: [] 
        },
        { 
          id: "f-c3", 
          name: "Final Exam", 
          weight: 0.5, 
          items: [
            { id: "fe-1", name: "Exam", score: "", maxScore: "100" }
          ] 
        },
      ]
    }
  ]
};