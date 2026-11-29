import type { TutorScenario } from '../types/medical';

export const TUTOR_SCENARIOS: TutorScenario[] = [
  {
    id: 'tutor-cardio-1',
    specialty: 'cardiology',
    titleEn: 'Outpatient Chest Tightness Evaluation',
    titleVi: 'Thăm khám ngoại trú: Đau tức ngực khi gắng sức',
    difficulty: 'Trung bình',
    patientAlias: 'Bệnh nhân giả định A (Nam, 54 tuổi)',
    chiefComplaintEn: 'Intermittent chest tightness when climbing stairs for 2 weeks.',
    chiefComplaintVi: 'Tức ngực từng cơn khi leo cầu thang trong 2 tuần.',
    learningObjectivesVi: [
      'Chào hỏi lịch sự và hỏi câu hỏi mở về triệu chứng chính',
      'Khai thác hướng lan cơn đau, yếu tố tăng/giảm và triệu chứng đi kèm',
      'Giải thích bước tiếp theo (đo ECG) bằng ngôn ngữ trấn an, dễ hiểu',
    ],
    initialPatientMessage:
      "Good morning, Doctor. I've been having this tight feeling in my chest over the past two weeks, and it's starting to worry me.",
    initialPatientMessageVi:
      'Chào bác sĩ. Hai tuần nay tôi hay bị cảm giác thắt ở ngực, bắt đầu thấy hơi lo lắng rồi ạ.',
    stages: [
      {
        stageIndex: 0,
        expectedFocusVi: 'Hỏi vị trí, thời điểm khởi phát hoặc yếu tố kích thích cơn đau.',
        keywords: ['where', 'when', 'start', 'trigger', 'exertion', 'stairs', 'walk', 'pain', 'point', 'long'],
        patientReply:
          'It feels right in the middle of my chest, usually when I walk uphill or climb two flights of stairs. It lasts about five minutes and eases when I stop and rest.',
        patientReplyVi:
          'Nó đau ngay giữa ngực tôi, thường lúc đi lên dốc hoặc leo hai tầng cầu thang. Kéo dài khoảng 5 phút rồi dịu đi khi tôi dừng lại nghỉ.',
        sampleProfessionalExpression:
          'Could you show me where the tightness is located, and what usually brings it on or makes it better?',
        sampleProfessionalExpressionVi:
          'Ông có thể chỉ giúp tôi vị trí cảm giác thắt ngực, và điều gì thường gây ra hoặc làm nó dịu đi không?',
        coachingNoteVi:
          'Giai đoạn đầu nên dùng câu hỏi mở kết hợp hỏi vị trí và yếu tố khởi phát (precipitating/relieving factors).',
      },
      {
        stageIndex: 1,
        expectedFocusVi: 'Hỏi hướng lan (tay trái, cổ, hàm) và triệu chứng đi kèm (khó thở, vã mồ hôi).',
        keywords: ['radiate', 'travel', 'spread', 'arm', 'neck', 'jaw', 'breath', 'sweat', 'dizzy', 'nausea', 'other'],
        patientReply:
          'Sometimes it radiates slightly to my left shoulder, and I feel a little short of breath, though I have not noticed cold sweats or dizziness.',
        patientReplyVi:
          'Thỉnh thoảng hơi lan lên vai trái và tôi thấy hơi hụt hơi một chút, nhưng không vã mồ hôi lạnh hay chóng mặt ạ.',
        sampleProfessionalExpression:
          'Does the tightness travel to your arm, neck, or jaw, and do you notice any shortness of breath or sweating?',
        sampleProfessionalExpressionVi:
          'Cảm giác thắt ngực có lan lên tay, cổ hay hàm không, và ông có thấy khó thở hay vã mồ hôi kèm theo không?',
        coachingNoteVi:
          'Với bệnh nhân, ưu tiên dùng "travel" hoặc "spread" thay cho thuật ngữ hàn lâm "radiate".',
      },
      {
        stageIndex: 2,
        expectedFocusVi: 'Hỏi tiền sử bệnh nền (tăng huyết áp, tiểu đường, hút thuốc) hoặc thuốc đang dùng.',
        keywords: ['history', 'condition', 'medication', 'blood pressure', 'diabetes', 'smoke', 'cholesterol', 'allergy', 'family'],
        patientReply:
          'I have had high blood pressure for six years and take amlodipine every morning. I also used to smoke about half a pack a day until last year.',
        patientReplyVi:
          'Tôi bị cao huyết áp 6 năm nay và uống amlodipine mỗi sáng. Trước đây tôi cũng hút nửa gói thuốc mỗi ngày cho đến năm ngoái mới bỏ.',
        sampleProfessionalExpression:
          'Do you have any medical conditions such as high blood pressure or diabetes, and are you taking any regular medications?',
        sampleProfessionalExpressionVi:
          'Ông có bệnh nền nào như tăng huyết áp hay đái tháo đường không, và hiện có đang dùng thuốc gì hằng ngày không?',
        coachingNoteVi:
          'Khai thác yếu tố nguy cơ tim mạch rất tốt. Có thể dùng "high blood pressure" thay cho "hypertension" khi nói với người bệnh.',
      },
      {
        stageIndex: 3,
        expectedFocusVi: 'Giải thích kế hoạch kiểm tra ban đầu (như đo điện tâm đồ ECG) và trấn an người bệnh.',
        keywords: ['ecg', 'ekg', 'electrocardiogram', 'test', 'check', 'blood', 'examine', 'heart', 'recommend', 'next'],
        patientReply:
          'That sounds very clear, Doctor. Please let me know when we can do the ECG so I can get checked properly.',
        patientReplyVi:
          'Nghe rất rõ ràng rồi ạ. Bác sĩ cho tôi làm điện tâm đồ sớm để kiểm tra kỹ nhé.',
        sampleProfessionalExpression:
          'Thank you for sharing those details. Next, I would like to examine your chest and perform a quick ECG to check your heart rhythm.',
        sampleProfessionalExpressionVi:
          'Cảm ơn ông đã chia sẻ chi tiết. Tiếp theo, tôi xin phép khám phổi tim và đo nhanh điện tâm đồ để kiểm tra nhịp tim cho ông.',
        coachingNoteVi:
          'Luôn giải thích mục đích cận lâm sàng ngắn gọn để người bệnh yên tâm hợp tác.',
      },
    ],
    source: 'Calgary-Cambridge Medical Interview & OSCE Practice Cases',
  },
  {
    id: 'tutor-peds-1',
    specialty: 'pediatrics',
    titleEn: 'Pediatric Fever & Hydration Check with Parent',
    titleVi: 'Khám Nhi khoa: Hỏi sốt và đánh giá mất nước với phụ huynh',
    difficulty: 'Cơ bản',
    patientAlias: 'Phụ huynh của bé giả định B (3 tuổi)',
    chiefComplaintEn: 'Fever of 38.9°C for two days and reduced appetite.',
    chiefComplaintVi: 'Trẻ sốt 38,9°C hai ngày nay và ăn uống kém.',
    learningObjectivesVi: [
      'Thể hiện sự đồng cảm với sự lo lắng của phụ huynh',
      'Hỏi lượng nước uống, số lần đi tiểu (tã ướt) và mức độ tỉnh táo của trẻ',
      'Dặn dò dấu hiệu cảnh báo bằng tiếng Anh rõ ràng',
    ],
    initialPatientMessage:
      "Hello Doctor, my three-year-old daughter has had a fever since Tuesday and she barely wants to eat anything today.",
    initialPatientMessageVi:
      'Chào bác sĩ, bé gái 3 tuổi nhà tôi sốt từ hôm thứ Ba và hôm nay bé hầu như không chịu ăn gì cả.',
    stages: [
      {
        stageIndex: 0,
        expectedFocusVi: 'Hỏi nhiệt độ cao nhất, triệu chứng kèm theo (ho, tiêu chảy, nôn).',
        keywords: ['high', 'temperature', 'cough', 'vomit', 'diarrhea', 'rash', 'ear', 'symptom', 'long', 'fever'],
        patientReply:
          'Her temperature reached 38.9°C last night. She has a runny nose and a mild cough, no vomiting or diarrhea, and no skin rash.',
        patientReplyVi:
          'Tối qua bé sốt tới 38,9 độ C. Bé có sổ mũi và ho nhẹ, không nôn trớ, không tiêu chảy và không nổi ban da ạ.',
        sampleProfessionalExpression:
          'I understand how worrying that can be. How high has her fever been, and has she had any cough, vomiting, or diarrhea?',
        sampleProfessionalExpressionVi:
          'Tôi hiểu chị đang rất lo lắng. Nhiệt độ cao nhất của bé là bao nhiêu, và bé có bị ho, nôn hay tiêu chảy không chị?',
        coachingNoteVi:
          'Câu mở đầu đồng cảm ("I understand how worrying that can be") giúp phụ huynh cởi mở hơn.',
      },
      {
        stageIndex: 1,
        expectedFocusVi: 'Đánh giá dấu hiệu mất nước và tri giác (uống nước, đi tiểu, chơi đùa/li bì).',
        keywords: ['drink', 'fluid', 'water', 'urine', 'pee', 'wet', 'play', 'active', 'sleep', 'alert', 'lethargic'],
        patientReply:
          'She still drinks small sips of water and had three wet diapers/bathroom visits today, though she is quieter and sleepier than usual.',
        patientReplyVi:
          'Bé vẫn uống được từng ngụm nước nhỏ và hôm nay đi tiểu được 3 lần, tuy nhiên bé ít chơi và buồn ngủ hơn bình thường.',
        sampleProfessionalExpression:
          'Is she able to keep fluids down, and how many times has she passed urine today? Does she still perk up between fevers?',
        sampleProfessionalExpressionVi:
          'Bé có uống và giữ được nước không, hôm nay bé đi tiểu mấy lần rồi, và giữa các cơn sốt bé có tỉnh táo chơi đùa lại không?',
        coachingNoteVi:
          'Cụm "keep fluids down" (uống không bị nôn) và "perk up" (tỉnh táo trở lại) rất tự nhiên trong giao tiếp Nhi khoa.',
      },
      {
        stageIndex: 2,
        expectedFocusVi: 'Hướng dẫn theo dõi tại nhà và dấu hiệu cảnh báo cần tái khám ngay.',
        keywords: ['fluid', 'hydrate', 'monitor', 'return', 'emergency', 'breathing', 'lethargic', 'examine', 'fever', 'care'],
        patientReply:
          'Thank you, Doctor. We will keep encouraging small sips of fluids and watch closely for any warning signs.',
        patientReplyVi:
          'Cảm ơn bác sĩ. Gia đình sẽ cho bé uống từng ngụm nước nhỏ thường xuyên và theo dõi sát các dấu hiệu cảnh báo ạ.',
        sampleProfessionalExpression:
          'Let us examine her throat and lungs first. At home, keep her well hydrated and return right away if she becomes lethargic or has trouble breathing.',
        sampleProfessionalExpressionVi:
          'Trước hết tôi sẽ khám họng và nghe phổi cho bé. Ở nhà chị nhớ bù nước đều đặn và đưa bé quay lại ngay nếu bé li bì hoặc thở mệt.',
        coachingNoteVi:
          'Luôn kết thúc bằng hướng dẫn rõ hành động tiếp theo (Safety netting).',
      },
    ],
    source: 'AAP Pediatric Communication & OSCE Scenarios',
  },
  {
    id: 'tutor-im-1',
    specialty: 'internal-medicine',
    titleEn: 'Medication Adherence & Diabetes Follow-up',
    titleVi: 'Tái khám Nội khoa: Tuân thủ thuốc và kiểm soát đường huyết',
    difficulty: 'Cơ bản',
    patientAlias: 'Bệnh nhân giả định C (Nữ, 58 tuổi)',
    chiefComplaintEn: 'Routine follow-up for type 2 diabetes with occasional missed doses.',
    chiefComplaintVi: 'Tái khám định kỳ đái tháo đường type 2, đôi khi quên uống thuốc.',
    learningObjectivesVi: [
      'Hỏi về việc dùng thuốc hằng ngày không phán xét (non-judgmental)',
      'Khai thác triệu chứng hạ đường huyết (run tay, vã mồ hôi, chóng mặt)',
      'Giải thích kết quả HbA1c nhẹ nhàng và khích lệ thay đổi lối sống',
    ],
    initialPatientMessage:
      "Hi Doctor, I'm here for my three-month diabetes checkup, though I have to admit I skipped a few evening pills last month.",
    initialPatientMessageVi:
      'Chào bác sĩ, tôi đến tái khám tiểu đường định kỳ 3 tháng, thú thật là tháng trước tôi có quên vài liều thuốc buổi tối.',
    stages: [
      {
        stageIndex: 0,
        expectedFocusVi: 'Hỏi lý do quên/bỏ thuốc một cách thông cảm (tác dụng phụ dạ dày, quên lịch).',
        keywords: ['why', 'reason', 'side effect', 'stomach', 'nausea', 'forget', 'difficult', 'understand', 'often'],
        patientReply:
          'Sometimes the metformin upsets my stomach if I eat a light dinner, so I skipped it a few nights.',
        patientReplyVi:
          'Thỉnh thoảng uống metformin làm tôi hơi cồn cào bụng nếu bữa tối ăn ít, nên tôi bỏ vài tối ạ.',
        sampleProfessionalExpression:
          'Thank you for being honest with me—that helps us adjust safely. Did you experience any stomach upset or other side effects?',
        sampleProfessionalExpressionVi:
          'Cảm ơn cô đã chia sẻ thẳng thắn, điều này giúp tôi điều chỉnh rất an toàn. Có phải thuốc làm cô khó chịu dạ dày hay gặp tác dụng phụ nào không?',
        coachingNoteVi:
          'Không phê phán bệnh nhân khi họ bỏ thuốc; hãy cảm ơn sự trung thực để tìm nguyên nhân thực sự.',
      },
      {
        stageIndex: 1,
        expectedFocusVi: 'Hỏi về cơn hạ đường huyết và thói quen ăn uống / vận động.',
        keywords: ['low', 'sugar', 'hypoglycemia', 'shaky', 'sweat', 'dizzy', 'diet', 'exercise', 'walk', 'meal'],
        patientReply:
          'No shaky hands or cold sweats, thankfully. I have been walking for 20 minutes after dinner most days.',
        patientReplyVi:
          'May quá tôi không bị run tay hay vã mồ hôi lạnh. Hầu hết các tối tôi đều đi bộ khoảng 20 phút sau ăn.',
        sampleProfessionalExpression:
          'Have you had any signs of low blood sugar such as shakiness, sweating, or dizziness? And how has your diet and exercise routine been?',
        sampleProfessionalExpressionVi:
          'Cô có gặp dấu hiệu hạ đường huyết như run tay, vã mồ hôi hay chóng mặt không? Và chế độ ăn uống, tập luyện dạo này thế nào ạ?',
        coachingNoteVi:
          'Kết hợp hỏi an toàn thuốc (hạ đường huyết) và khích lệ thói quen đi bộ của người bệnh.',
      },
      {
        stageIndex: 2,
        expectedFocusVi: 'Giải thích hướng xử trí (uống thuốc ngay trong/sau bữa ăn, kiểm tra HbA1c).',
        keywords: ['meal', 'food', 'hba1c', 'blood test', 'extended', 'adjust', 'great', 'keep', 'follow'],
        patientReply:
          'Taking it right with dinner makes much more sense. Thank you for explaining that so clearly, Doctor.',
        patientReplyVi:
          'Uống ngay trong bữa tối nghe hợp lý hơn hẳn. Cảm ơn bác sĩ đã giải thích rất dễ hiểu ạ.',
        sampleProfessionalExpression:
          'Great job with the evening walks! Taking metformin right with your meal can ease stomach upset, and let us review your HbA1c together.',
        sampleProfessionalExpressionVi:
          'Cô duy trì đi bộ buổi tối rất tốt! Uống metformin ngay cùng bữa ăn sẽ giảm cồn cào bụng, giờ chúng ta cùng xem chỉ số HbA1c nhé.',
        coachingNoteVi:
          'Khen ngợi nỗ lực tích cực trước khi đưa ra hướng dẫn điều chỉnh.',
      },
    ],
    source: 'ADA Patient-Centered Communication Framework',
  },
];
