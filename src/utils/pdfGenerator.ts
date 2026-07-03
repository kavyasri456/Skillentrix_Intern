import { jsPDF } from "jspdf";
import { CandidateEvaluation } from "../types";

/**
 * Generates and downloads a formal, highly styled PDF evaluation report
 * for standard candidate screening.
 */
export function generateEvaluationPDF(evalData: CandidateEvaluation, jobTitle: string) {
  // Create PDF document (Portrait, letter size: 215.9mm x 279.4mm)
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "letter"
  });

  const pageWidth = 215.9;
  const pageHeight = 279.4;
  const margin = 20;
  const contentWidth = pageWidth - (margin * 2); // 175.9mm
  
  let y = 25; // Continuous vertical cursor

  // Brand Palette
  const colors = {
    primary: { r: 30, g: 41, b: 59 },      // Slate 800 (Navy slate)
    secondary: { r: 79, g: 70, b: 229 },  // Indigo 600
    textMain: { r: 15, g: 23, b: 42 },     // Slate 900
    textBody: { r: 71, g: 85, b: 105 },    // Slate 600
    bgMuted: { r: 248, g: 250, b: 252 },   // Slate 50
    border: { r: 226, g: 232, b: 240 },    // Slate 200
    emerald: { r: 5, g: 150, b: 105 },     // Emerald 600
    rose: { r: 225, g: 29, b: 72 },        // Rose 600
    amber: { r: 217, g: 119, b: 6 }       // Amber 600
  };

  /**
   * Safe page break utility.
   * Increments page if needed, resetting y to margin.
   */
  function ensureYSpace(needed: number) {
    if (y + needed > pageHeight - margin - 15) {
      doc.addPage();
      drawPageDecorations();
      y = margin + 10;
    }
  }

  /**
   * Background styling, header & footer rules for subsequent template layouts.
   */
  function drawPageDecorations() {
    const totalPages = (doc as any).internal.getNumberOfPages();
    
    // Header Line Accent (top margin)
    doc.setDrawColor(colors.primary.r, colors.primary.g, colors.primary.b);
    doc.setLineWidth(1);
    doc.line(margin, 12, pageWidth - margin, 12);

    // Footer lines
    doc.setDrawColor(colors.border.r, colors.border.g, colors.border.b);
    doc.setLineWidth(0.5);
    doc.line(margin, pageHeight - 15, pageWidth - margin, pageHeight - 15);

    // Footer Text
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(colors.textBody.r, colors.textBody.g, colors.textBody.b);
    doc.text("Automated Technical Fit & Candidate Screening Report", margin, pageHeight - 10);
    doc.text(`Page ${totalPages}`, pageWidth - margin - 12, pageHeight - 10);
  }

  // --- Initial Setup & Background Accent for Header ---
  drawPageDecorations();

  // Document Title Over-heading
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(colors.secondary.r, colors.secondary.g, colors.secondary.b);
  doc.text("EXECUTIVE CANDIDATE EVALUATION SCREENING", margin, y);
  y += 5;

  // Main Title: Position Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(colors.primary.r, colors.primary.g, colors.primary.b);
  
  // Word wrap job title representation in case it is very long
  const wrappedJobTitle = doc.splitTextToSize(jobTitle || "Standard Job Role", contentWidth);
  wrappedJobTitle.forEach((line: string) => {
    ensureYSpace(8);
    doc.text(line, margin, y);
    y += 8;
  });
  y += 2;

  // ----------------------------------------------------
  // SECTION 1: CANDIDATE INFO & METRICS CARD (BENTO)
  // ----------------------------------------------------
  ensureYSpace(45);
  
  // Card background
  const cardHeight = 36;
  doc.setFillColor(colors.bgMuted.r, colors.bgMuted.g, colors.bgMuted.b);
  doc.setDrawColor(colors.border.r, colors.border.g, colors.border.b);
  doc.setLineWidth(0.5);
  doc.rect(margin, y, contentWidth, cardHeight, "FD");

  // Candidate Details Column (Left side of card)
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(colors.primary.r, colors.primary.g, colors.primary.b);
  doc.text("Candidate Information", margin + 6, y + 7);

  // Name, Email, Phone
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(colors.textMain.r, colors.textMain.g, colors.textMain.b);
  
  doc.text("Name:", margin + 6, y + 14);
  doc.text("Email:", margin + 6, y + 21);
  doc.text("Phone:", margin + 6, y + 28);

  doc.setFont("helvetica", "normal");
  doc.setTextColor(colors.textBody.r, colors.textBody.g, colors.textBody.b);
  doc.text(evalData.candidateName || "Not provided", margin + 18, y + 14);
  doc.text(evalData.candidateEmail || "Not provided", margin + 18, y + 21);
  doc.text(evalData.candidatePhone || "Not provided", margin + 20, y + 28);

  // Score Highlight Column (Right side of card)
  const scoreColX = margin + 115;
  
  // Recommendation coloring
  let recColor = colors.amber;
  const recLower = (evalData.recommendation || "").toLowerCase();
  if (recLower.includes("highly")) {
    recColor = colors.emerald;
  } else if (recLower.includes("recommended")) {
    recColor = colors.emerald;
  } else if (recLower.includes("not")) {
    recColor = colors.rose;
  }

  // Draw Match Score Box
  doc.setFillColor(recColor.r, recColor.g, recColor.b);
  doc.rect(scoreColX, y + 5, 42, 10, "F");

  // Output recommendation on white text in badge
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(255, 255, 255);
  doc.text(evalData.matchScore ? `${evalData.matchScore}% Match` : "N/A Score", scoreColX + 21, y + 11.5, { align: "center" });

  // Recommendation title label
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(colors.textBody.r, colors.textBody.g, colors.textBody.b);
  doc.text("RECOMMENDATION:", scoreColX, y + 20);

  // Large Recommendation value text
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(recColor.r, recColor.g, recColor.b);
  const recLines = doc.splitTextToSize(evalData.recommendation || "Needs Review", 48);
  recLines.forEach((line: string, idx: number) => {
    doc.text(line, scoreColX, y + 25 + (idx * 4.5));
  });

  y += cardHeight + 8;

  // ----------------------------------------------------
  // SECTION 2: EXECUTIVE CANDIDATE SUMMARY
  // ----------------------------------------------------
  ensureYSpace(30);
  
  // Divider and Subheading
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(colors.primary.r, colors.primary.g, colors.primary.b);
  doc.text("Executive Summary & Narrative", margin, y);
  y += 4;
  
  doc.setDrawColor(colors.primary.r, colors.primary.g, colors.primary.b);
  doc.setLineWidth(0.4);
  doc.line(margin, y, margin + 45, y);
  y += 5;

  // Render narrative summary
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(colors.textBody.r, colors.textBody.g, colors.textBody.b);

  const summaryParagraphs = (evalData.summary || "No executive summary parsed.").split("\n");
  summaryParagraphs.forEach((pText) => {
    if (!pText.trim()) return;
    const wrappedSummary = doc.splitTextToSize(pText.trim(), contentWidth);
    wrappedSummary.forEach((line: string) => {
      ensureYSpace(5);
      doc.text(line, margin, y);
      y += 5.2;
    });
    y += 2.5; // paragraph spacing
  });
  y += 3;

  // ----------------------------------------------------
  // SECTION 3: KEY SCREENING MATRIX (STRENGTHS vs RESERVATIONS)
  // ----------------------------------------------------
  ensureYSpace(45);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(colors.primary.r, colors.primary.g, colors.primary.b);
  doc.text("Core Strengths vs. Areas of Reservation", margin, y);
  y += 4;
  
  doc.setDrawColor(colors.primary.r, colors.primary.g, colors.primary.b);
  doc.setLineWidth(0.4);
  doc.line(margin, y, margin + 70, y);
  y += 6;

  // Two column layout context space
  const colWidth = (contentWidth - 6) / 2; // ~85mm
  const colLeftX = margin;
  const colRightX = margin + colWidth + 6;

  const strengthsList = evalData.strengths || [];
  const weaknessesList = evalData.weaknesses || [];

  // Temporary arrays to handle printing lines aligned
  let leftY = y;
  let rightY = y;

  // Left Column (Strengths)
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(colors.emerald.r, colors.emerald.g, colors.emerald.b);
  doc.text("✓ CANDIDATE STRENGTHS", colLeftX, leftY);
  leftY += 5.5;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(colors.textBody.r, colors.textBody.g, colors.textBody.b);

  if (strengthsList.length === 0) {
    doc.text("• No exceptional strengths compiled.", colLeftX, leftY);
    leftY += 5;
  } else {
    strengthsList.forEach((str) => {
      const wrappedStr = doc.splitTextToSize(`• ${str}`, colWidth);
      wrappedStr.forEach((line: string) => {
        if (leftY + 6 > pageHeight - margin - 15) {
          // Special multi-column alignment trigger
          doc.addPage();
          drawPageDecorations();
          leftY = margin + 10;
          rightY = margin + 10;
        }
        doc.text(line, colLeftX, leftY);
        leftY += 4.8;
      });
      leftY += 1.5;
    });
  }

  // Right Column (Weaknesses)
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(colors.amber.r, colors.amber.g, colors.amber.b);
  doc.text("! AREAS FOR RESERVATION", colRightX, rightY);
  rightY += 5.5;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(colors.textBody.r, colors.textBody.g, colors.textBody.b);

  if (weaknessesList.length === 0) {
    doc.text("• No key alignment concerns mapped.", colRightX, rightY);
    rightY += 5;
  } else {
    weaknessesList.forEach((weak) => {
      const wrappedWeak = doc.splitTextToSize(`• ${weak}`, colWidth);
      wrappedWeak.forEach((line: string) => {
        if (rightY + 6 > pageHeight - margin - 15) {
          // Special multi-column alignment trigger
          doc.addPage();
          drawPageDecorations();
          leftY = margin + 10;
          rightY = margin + 10;
        }
        doc.text(line, colRightX, rightY);
        rightY += 4.8;
      });
      rightY += 1.5;
    });
  }

  // Set the global cursor Y to the max of left and right lists
  y = Math.max(leftY, rightY) + 6;

  // ----------------------------------------------------
  // SECTION 4: DETAILED SKILLS ASSESSMENTS (PILLS & LISTS)
  // ----------------------------------------------------
  ensureYSpace(40);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(colors.primary.r, colors.primary.g, colors.primary.b);
  doc.text("Mapped Credentials & Skills Assessment", margin, y);
  y += 4;
  
  doc.setDrawColor(colors.primary.r, colors.primary.g, colors.primary.b);
  doc.setLineWidth(0.4);
  doc.line(margin, y, margin + 70, y);
  y += 6;

  // Direct Credentials Mapped
  ensureYSpace(20);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(colors.emerald.r, colors.emerald.g, colors.emerald.b);
  doc.text("Direct Credentials Mapped (Direct Eligibility)", margin, y);
  y += 4.5;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(colors.textBody.r, colors.textBody.g, colors.textBody.b);

  const matchedStr = (evalData.matchedSkills || []).join(", ");
  const wrappedMatched = doc.splitTextToSize(matchedStr || "None detected", contentWidth);
  wrappedMatched.forEach((line: string) => {
    ensureYSpace(5);
    doc.text(line, margin, y);
    y += 5;
  });
  y += 3;

  // Key Competency Gaps Identified
  ensureYSpace(20);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(colors.rose.r, colors.rose.g, colors.rose.b);
  doc.text("Key Competency Gaps Identified (Missing Attributes)", margin, y);
  y += 4.5;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(colors.textBody.r, colors.textBody.g, colors.textBody.b);

  const missingStr = (evalData.missingSkills || []).join(", ");
  const wrappedMissing = doc.splitTextToSize(missingStr || "None (Fully met requested profile skills)", contentWidth);
  wrappedMissing.forEach((line: string) => {
    ensureYSpace(5);
    doc.text(line, margin, y);
    y += 5;
  });
  y += 3;

  // Additional Relevant Skills
  const additionalList = evalData.additionalSkills || [];
  if (additionalList.length > 0) {
    ensureYSpace(20);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(colors.secondary.r, colors.secondary.g, colors.secondary.b);
    doc.text("Additional Beneficial Technical & Non-Technical Values", margin, y);
    y += 4.5;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(colors.textBody.r, colors.textBody.g, colors.textBody.b);

    const extraStr = additionalList.join(", ");
    const wrappedExtra = doc.splitTextToSize(extraStr, contentWidth);
    wrappedExtra.forEach((line: string) => {
      ensureYSpace(5);
      doc.text(line, margin, y);
      y += 5;
    });
    y += 3;
  }

  // ----------------------------------------------------
  // SECTION 5: ACTIONABLE UPSKILLING RECOMMENDATIONS
  // ----------------------------------------------------
  const upskillList = evalData.areasForImprovement || [];
  if (upskillList.length > 0) {
    ensureYSpace(35);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(colors.primary.r, colors.primary.g, colors.primary.b);
    doc.text("Strategic Upskilling Recommendations", margin, y);
    y += 4;
    
    doc.setDrawColor(colors.primary.r, colors.primary.g, colors.primary.b);
    doc.setLineWidth(0.4);
    doc.line(margin, y, margin + 65, y);
    y += 6;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(colors.textBody.r, colors.textBody.g, colors.textBody.b);

    upskillList.forEach((recItem) => {
      const wrappedRec = doc.splitTextToSize(`→ ${recItem}`, contentWidth);
      wrappedRec.forEach((line: string) => {
        ensureYSpace(4.5);
        doc.text(line, margin, y);
        y += 4.5;
      });
      y += 1.5;
    });
  }

  // ----------------------------------------------------
  // SECTION 6: RECOMMENDED INTERVIEW QUESTIONS
  // ----------------------------------------------------
  const recommendedQuestions = evalData.recommendedQuestions || [];
  if (recommendedQuestions.length > 0) {
    ensureYSpace(35);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(colors.primary.r, colors.primary.g, colors.primary.b);
    doc.text("Recommended Interview Questions", margin, y);
    y += 4;
    
    doc.setDrawColor(colors.primary.r, colors.primary.g, colors.primary.b);
    doc.setLineWidth(0.4);
    doc.line(margin, y, margin + 65, y);
    y += 6;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(colors.textBody.r, colors.textBody.g, colors.textBody.b);

    recommendedQuestions.forEach((q, idx) => {
      const wrappedQ = doc.splitTextToSize(`${idx + 1}. ${q}`, contentWidth);
      wrappedQ.forEach((line: string) => {
        ensureYSpace(4.5);
        doc.text(line, margin, y);
        y += 4.5;
      });
      y += 2.0;
    });
  }

  // --- Final signature bottom details ---
  ensureYSpace(20);
  y += 6;
  doc.setFont("helvetica", "italic");
  doc.setFontSize(8);
  doc.setTextColor(140, 140, 140);
  doc.text(`Report generated electronically on ${new Date().toLocaleDateString()} via Cloud AI Talent Screener`, margin, y);

  // Trigger browser download link
  const fileNameCandidate = (evalData.candidateName || "Candidate")
    .trim()
    .replace(/[^a-z0-9]/gi, "_")
    .substring(0, 30);
  const pdfFileName = `${fileNameCandidate}_Screening_Report.pdf`;
  doc.save(pdfFileName);
}
