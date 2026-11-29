import type { SpecialtyInfo } from '../types/medical';

export const SPECIALTIES: SpecialtyInfo[] = [
  {
    id: 'internal-medicine',
    nameEn: 'Internal Medicine',
    nameVi: 'Nội khoa',
    shortDescVi:
      'Thuật ngữ khám bệnh lý nội khoa tổng quát, hô hấp, tiêu hóa, nội tiết và quản lý bệnh mạn tính.',
    keyFocusVi: ['Khai thác bệnh sử toàn diện', 'Quản lý tăng huyết áp & đái tháo đường', 'Báo cáo hội chẩn'],
    referenceSource: "Harrison's Principles of Internal Medicine (21st ed.)",
  },
  {
    id: 'cardiology',
    nameEn: 'Cardiology',
    nameVi: 'Tim mạch',
    shortDescVi:
      'Từ vựng chuyên sâu về triệu chứng đau ngực, suy tim, rối loạn nhịp, điện tâm đồ và can thiệp mạch.',
    keyFocusVi: ['Đánh giá đau thắt ngực', 'Giải thích siêu âm tim & ECG', 'Tư vấn thuốc chống đông'],
    referenceSource: 'ESC Clinical Practice Guidelines & Braunwald Heart Disease',
  },
  {
    id: 'neurology',
    nameEn: 'Neurology',
    nameVi: 'Thần kinh',
    shortDescVi:
      'Thuật ngữ khám 12 đôi dây thần kinh sọ, đột quỵ cấp, động kinh, đau đầu và rối loạn vận động.',
    keyFocusVi: ['Khám thần kinh khu trú', 'Nhận diện dấu hiệu đột quỵ (FAST)', 'Đánh giá tri giác Glasgow'],
    referenceSource: "Adams and Victor's Principles of Neurology",
  },
  {
    id: 'pediatrics',
    nameEn: 'Pediatrics',
    nameVi: 'Nhi khoa',
    shortDescVi:
      'Giao tiếp ân cần với phụ huynh, đánh giá phát triển thể chất, tiêm chủng và bệnh lý hô hấp – tiêu hóa ở trẻ.',
    keyFocusVi: ['Hỏi bệnh sử qua phụ huynh', 'Đánh giá mất nước & sốt ở trẻ', 'Hướng dẫn liều thuốc theo cân nặng'],
    referenceSource: 'Nelson Textbook of Pediatrics & AAP Terminology',
  },
  {
    id: 'ob-gyn',
    nameEn: 'Obstetrics and Gynecology',
    nameVi: 'Sản Phụ khoa',
    shortDescVi:
      'Thuật ngữ quản lý thai kỳ, chuyển dạ, siêu âm sản khoa, sức khỏe sinh sản và tư vấn tế nhị cho sản phụ.',
    keyFocusVi: ['Khai thác tiền sử sản khoa (PARA)', 'Theo dõi dấu hiệu chuyển dạ', 'Tư vấn sàng lọc trước sinh'],
    referenceSource: 'Williams Obstetrics & ACOG Patient Education Standards',
  },
  {
    id: 'surgery',
    nameEn: 'Surgery',
    nameVi: 'Ngoại khoa',
    shortDescVi:
      'Thuật ngữ giải phẫu ngoại khoa, đánh giá bụng ngoại khoa, giải thích quy trình phẫu thuật và chăm sóc hậu phẫu.',
    keyFocusVi: ['Giải thích cam kết phẫu thuật', 'Theo dõi vết mổ & nhiễm trùng', 'Hướng dẫn phục hồi sau mổ'],
    referenceSource: 'Sabiston Textbook of Surgery & WHO Surgical Safety Checklist',
  },
  {
    id: 'emergency-medicine',
    nameEn: 'Emergency Medicine',
    nameVi: 'Cấp cứu',
    shortDescVi:
      'Giao tiếp nhanh, chính xác trong phân loại bệnh nhân (triage), xử trí sốc, chấn thương và cấp cứu ngừng tuần hoàn.',
    keyFocusVi: ['Đánh giá ABCDE nhanh', 'Phân loại mức độ nặng (Triage)', 'Bàn giao ca cấp cứu SBAR'],
    referenceSource: "Tintinalli's Emergency Medicine & ATLS Guidelines",
  },
  {
    id: 'radiology',
    nameEn: 'Radiology',
    nameVi: 'Chẩn đoán hình ảnh',
    shortDescVi:
      'Thuật ngữ đọc và mô tả phim X-quang, CT scan, MRI, siêu âm và giải thích kết quả hình ảnh học cho bệnh nhân.',
    keyFocusVi: ['Mô tả tổn thương đậm độ/tín hiệu', 'An toàn thuốc cản quang', 'Đọc kết quả X-quang ngực'],
    referenceSource: 'Radiopaedia Clinical Glossary & ACR Appropriateness Criteria',
  },
  {
    id: 'laboratory-medicine',
    nameEn: 'Laboratory Medicine',
    nameVi: 'Xét nghiệm Y học',
    shortDescVi:
      'Thuật ngữ huyết học, sinh hóa máu, vi sinh, chỉ số tham chiếu và cách truyền đạt kết quả xét nghiệm dễ hiểu.',
    keyFocusVi: ['Công thức máu toàn phần (CBC)', 'Sinh hóa gan – thận – điện giải', 'Kháng sinh đồ & cấy máu'],
    referenceSource: "Henry's Clinical Diagnosis and Management by Laboratory Methods",
  },
];

export const SPECIALTY_MAP: Record<string, SpecialtyInfo> = Object.fromEntries(
  SPECIALTIES.map((s) => [s.id, s])
);
