export type DocumentType =
  | "invoice"
  | "reminder"
  | "contract"
  | "official_letter"
  | "insurance"
  | "unknown";

export type RiskLevel = "low" | "medium" | "high";
export type Priority = "low" | "medium" | "high";
export type ImageQuality = "good" | "poor" | "unreadable";

export interface FactField {
  value: string;
  confidence: number;
}

export interface MoneyField {
  value: string;
  currency: string;
  confidence: number;
}

export interface DeadlineField {
  value: string;
  iso: string;
  confidence: number;
}

export type DocumentIntegrity = "single" | "multi_page" | "mixed_documents";

export interface DocumentAnalysis {
  document_type: DocumentType;
  document_subtype: string;
  image_quality: ImageQuality;
  document_integrity: DocumentIntegrity;
  detected_documents: string[];

  simple_explanation: string;
  letter_content: string;
  summary: string;

  facts: {
    amount: MoneyField;
    refund: MoneyField;
    deadline: DeadlineField;
    sender: FactField;
    iban: FactField;
    reference: FactField;
    contact: FactField;
  };

  relevant_facts: string[];
  context_hint: string;
  common_actions: string[];

  required_action: { text: string; confidence: number };

  consequences_if_ignored: {
    text: string;
    is_explicit_in_document: boolean;
    confidence: number;
    risk_level: RiskLevel;
  };

  task: {
    title: string;
    action: string;
    due_date: string;
    priority: Priority;
  };

  overall_confidence: number;
}
