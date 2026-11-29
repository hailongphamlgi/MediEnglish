import type { QuizQuestion } from '../types/medical';

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // Multiple Choice Questions
  {
    id: 'q-mc-1',
    type: 'multiple_choice',
    specialty: 'internal-medicine',
    promptEn: 'Which medical term best replaces "shortness of breath on exertion" in a formal clinical note?',
    promptVi: 'Thuật ngữ y khoa nào thay thế chính xác nhất cho "khó thở khi gắng sức" trong hồ sơ bệnh án?',
    options: [
      'Diaphoresis on exertion',
      'Dyspnea on exertion',
      'Dysarthria on exertion',
      'Dehiscence on exertion',
    ],
    correctIndex: 1,
    explanationVi:
      '"Dyspnea" có nghĩa là khó thở. "Diaphoresis" là vã mồ hôi, "Dysarthria" là nói khó và "Dehiscence" là bục vết mổ.',
    source: "Harrison's Principles of Internal Medicine",
  },
  {
    id: 'q-mc-2',
    type: 'multiple_choice',
    specialty: 'cardiology',
    promptEn: 'When explaining angina radiation to a patient, which phrasing is clearest and most natural?',
    promptVi: 'Khi hỏi bệnh nhân về hướng lan của cơn đau thắt ngực, câu nào tự nhiên và dễ hiểu nhất?',
    options: [
      'Does your precordial pain exhibit radiation toward the brachial region?',
      'Does the tightness travel into your left arm, neck, or jaw?',
      'Do you experience auscultation in your left shoulder?',
      'Is your arrhythmia radiating to the apex?',
    ],
    correctIndex: 1,
    explanationVi:
      'Với bệnh nhân, dùng động từ "travel" hoặc "spread" kết hợp bộ phận cơ thể ("left arm, neck, jaw") giúp người bệnh hiểu ngay lập tức.',
    source: 'Calgary-Cambridge Communication Guide',
  },
  {
    id: 'q-mc-3',
    type: 'multiple_choice',
    specialty: 'pediatrics',
    promptEn: 'A sunken anterior fontanelle in a 6-month-old infant is most suggestive of which condition?',
    promptVi: 'Thóp trước trũng ở trẻ 6 tháng tuổi gợi ý mạnh nhất tình trạng nào?',
    options: ['Dehydration', 'Croup', 'Asthma', 'Immunization reaction'],
    correctIndex: 0,
    explanationVi:
      'Thóp trước trũng ("sunken anterior fontanelle") là dấu hiệu thực thể điển hình của mất nước (dehydration) ở trẻ nhũ nhi.',
    source: 'Nelson Textbook of Pediatrics',
  },
  {
    id: 'q-mc-4',
    type: 'multiple_choice',
    specialty: 'emergency-medicine',
    promptEn: 'What is the immediate first-line medication for acute anaphylaxis?',
    promptVi: 'Thuốc hàng đầu cần xử trí ngay lập tức trong phản vệ cấp (anaphylaxis) là gì?',
    options: [
      'Oral antihistamine',
      'Intramuscular epinephrine',
      'Subcutaneous insulin',
      'Intravenous furosemide',
    ],
    correctIndex: 1,
    explanationVi:
      'Tiêm bắp epinephrine ("intramuscular epinephrine") là lựa chọn đầu tay và khẩn cấp nhất trong xử trí phản vệ.',
    source: 'World Allergy Organization Anaphylaxis Guidelines',
  },
  {
    id: 'q-mc-5',
    type: 'multiple_choice',
    specialty: 'ob-gyn',
    promptEn: 'Which trio of warning symptoms should pregnant patients report immediately when screening for preeclampsia?',
    promptVi: 'Bộ ba triệu chứng cảnh báo nào thai phụ cần báo ngay để sàng lọc tiền sản giật (preeclampsia)?',
    options: [
      'Mild ankle swelling, increased appetite, fatigue',
      'Severe headache, visual changes, right upper quadrant pain',
      'Mild backache, heartburn, nasal congestion',
      'Morning nausea, breast tenderness, frequent urination',
    ],
    correctIndex: 1,
    explanationVi:
      'Đau đầu dữ dội (severe headache), nhìn mờ/rối loạn thị giác (visual changes) và đau vùng thượng vị/hạ sườn phải là dấu hiệu cảnh báo tiền sản giật nặng.',
    source: 'ACOG Practice Bulletin',
  },

  // Fill in the Blanks Questions
  {
    id: 'q-fb-1',
    type: 'fill_blank',
    specialty: 'surgery',
    sentenceBefore: 'Watch for wound ',
    sentenceAfter: ', purulent drainage, or spreading erythema around the surgical incision.',
    hintVi: 'Thuật ngữ chỉ tình trạng "bục vết mổ / hở miệng vết khâu" (bắt đầu bằng chữ d).',
    acceptedAnswers: ['dehiscence'],
    displayAnswer: 'dehiscence',
    wordBank: ['dehiscence', 'auscultation', 'stridor', 'hemolysis'],
    explanationVi:
      '"Wound dehiscence" là tình trạng mép vết mổ bị tách hở. Đây là biến chứng ngoại khoa cần dặn bệnh nhân theo dõi khi xuất viện.',
    source: 'Sabiston Textbook of Surgery',
  },
  {
    id: 'q-fb-2',
    type: 'fill_blank',
    specialty: 'radiology',
    sentenceBefore: 'Before administering intravenous iodinated ',
    sentenceAfter: ' medium, always verify renal function and allergy history.',
    hintVi: 'Thuật ngữ chỉ "thuốc cản quang" (1 từ, bắt đầu bằng chữ c).',
    acceptedAnswers: ['contrast'],
    displayAnswer: 'contrast',
    wordBank: ['contrast', 'triage', 'consolidation', 'gestational'],
    explanationVi:
      '"Contrast medium" (hoặc contrast dye) là thuốc cản quang dùng trong chụp CT có tiêm thuốc.',
    source: 'ACR Manual on Contrast Media',
  },
  {
    id: 'q-fb-3',
    type: 'fill_blank',
    specialty: 'laboratory-medicine',
    sentenceBefore: 'In vitro ',
    sentenceAfter: ' can falsely elevate serum potassium levels in a blood specimen.',
    hintVi: 'Thuật ngữ chỉ "tan máu / vỡ hồng cầu" (1 từ, bắt đầu bằng chữ h).',
    acceptedAnswers: ['hemolysis', 'haemolysis'],
    displayAnswer: 'hemolysis',
    wordBank: ['hemolysis', 'leukocytosis', 'paresthesia', 'exacerbation'],
    explanationVi:
      '"Hemolysis" (Anh-Mỹ) hoặc "haemolysis" (Anh-Anh) là vỡ hồng cầu, nguyên nhân phổ biến gây tăng kali giả tạo trên mẫu máu.',
    source: "Henry's Clinical Diagnosis",
  },
  {
    id: 'q-fb-4',
    type: 'fill_blank',
    specialty: 'neurology',
    sentenceBefore: 'Sudden onset of facial droop and left-sided ',
    sentenceAfter: ' requires urgent stroke evaluation.',
    hintVi: 'Thuật ngữ chỉ "yếu nửa người" (không phải liệt hoàn toàn).',
    acceptedAnswers: ['hemiparesis'],
    displayAnswer: 'hemiparesis',
    wordBank: ['hemiparesis', 'photophobia', 'palpitations', 'dyspnea'],
    explanationVi:
      '"Hemiparesis" là yếu nửa người, dấu hiệu cốt lõi trong thang điểm nhận diện đột quỵ FAST.',
    source: 'AHA/ASA Stroke Terminology',
  },

  // Matching Questions
  {
    id: 'q-match-1',
    type: 'matching',
    specialty: 'internal-medicine',
    promptVi: 'Ghép 4 thuật ngữ Nội khoa & Tim mạch với nghĩa tiếng Việt chính xác:',
    pairs: [
      { id: 'm1', english: 'Exacerbation', vietnamese: 'Đợt cấp của bệnh mạn tính' },
      { id: 'm2', english: 'Comorbidity', vietnamese: 'Bệnh đồng mắc / bệnh nền' },
      { id: 'm3', english: 'Palpitations', vietnamese: 'Đánh trống ngực' },
      { id: 'm4', english: 'Arrhythmia', vietnamese: 'Rối loạn nhịp tim' },
    ],
    explanationVi:
      'Ghi nhớ nhóm thuật ngữ này giúp đọc hiểu nhanh phần tiền sử (Past Medical History) và đánh giá tim mạch.',
    source: 'Oxford Handbook of Clinical Medicine',
  },
  {
    id: 'q-match-2',
    type: 'matching',
    specialty: 'emergency-medicine',
    promptVi: 'Ghép 4 thuật ngữ Cấp cứu & Chẩn đoán hình ảnh với nghĩa tiếng Việt:',
    pairs: [
      { id: 'm5', english: 'Triage', vietnamese: 'Phân loại ưu tiên cấp cứu' },
      { id: 'm6', english: 'Resuscitation', vietnamese: 'Hồi sức cấp cứu' },
      { id: 'm7', english: 'Pneumothorax', vietnamese: 'Tràn khí màng phổi' },
      { id: 'm8', english: 'Consolidation', vietnamese: 'Đông đặc phổi' },
    ],
    explanationVi:
      'Đây là 4 thuật ngữ tần suất cao nhất khi hội chẩn nhanh giữa khoa Cấp cứu và Chẩn đoán hình ảnh.',
    source: "Tintinalli's Emergency Medicine & Radiopaedia",
  },
  {
    id: 'q-match-3',
    type: 'matching',
    specialty: 'ob-gyn',
    promptVi: 'Ghép 4 thuật ngữ Sản Phụ khoa & Nhi khoa với nghĩa tiếng Việt:',
    pairs: [
      { id: 'm9', english: 'Gestational age', vietnamese: 'Tuổi thai' },
      { id: 'm10', english: 'Contractions', vietnamese: 'Cơn gò tử cung' },
      { id: 'm11', english: 'Stridor', vietnamese: 'Thở rít thanh quản' },
      { id: 'm12', english: 'Lethargic', vietnamese: 'Li bì, lừ đừ' },
    ],
    explanationVi:
      'Nắm chắc các từ khóa này giúp bác sĩ Sản và Nhi khai thác bệnh sử và dặn dò dấu hiệu nguy hiểm rõ ràng.',
    source: 'Williams Obstetrics & Nelson Pediatrics',
  },
];
