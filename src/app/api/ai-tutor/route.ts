import { NextResponse } from "next/server";

interface AiTutorRequest {
  subject?: string;
  question?: string;
}

const DEMO_ANSWERS: Record<string, string> = {
  Matematika:
    "Matematika bo'yicha savolingiz qabul qilindi! Masalani yechishda avval berilgan qiymatlarni alohida yozib oling, so'ngra mos formulani (masalan, kvadrat tenglama uchun diskriminant D = b² - 4ac yoki logarifm ta'rifi a^x = b) qo'llang.",
  Fizika:
    "Fizika bo'yicha savolingiz qabul qilindi! Har doim barcha kattaliklarni SI birliklar tizimiga (metr, kilogramm, soniya) o'tkazib oling, keyin asosiy qonunni (masalan, F = m·a yoki I = U/R) yozing.",
  "Ona tili va adabiyot":
    "Ona tili va adabiyot bo'yicha savolingiz qabul qilindi! Gap tahlilida avval kesimni, so'ngra egaga beriladigan savol orqali bosh bo'laklarni topish eng to'g'ri usuldir.",
  Tarix:
    "Tarix bo'yicha savolingiz qabul qilindi! Tarixiy voqealarni eslab qolish uchun ularni davrlar zanjiriga (Qadimgi davr → O'rta asrlar → Temuriylar → Xonliklar → Mustaqillik) bog'lab o'rganing.",
  "Rus tili":
    "Rus tili bo'yicha savolingiz qabul qilindi! Padejlarni tanlashda fe'ldan keyin keladigan savol so'ziga (кого/чего, кому/чему, куда/где) e'tibor bering.",
  "Ingliz tili":
    "Ingliz tili bo'yicha savolingiz qabul qilindi! Zamonlarni tanlashda gapdagi kalit so'zlarga (every day → Present Simple, yesterday → Past Simple, tomorrow → Future Simple) qarang.",
};

function getSmartDemoAnswer(subject: string, question: string): string {
  const q = question.toLowerCase();

  if (q.includes("amir temur") || q.includes("temur")) {
    return `Amir Temur davlati haqida eng muhim 5 ta fakt (Tarix):
1. Amir Temur 1336-yil 9-aprelda Kesh (Shahrisabz) yaqinidagi Xo'ja Ilg'or qishlog'ida tug'ilgan.
2. 1370-yilda Movarounnahrda markazlashgan qudratli davlatga asos solgan va Samarqandni poytaxt qilgan.
3. "Temur tuzuklari" — davlat boshqaruvi, adolat va harbiy san'at haqidagi mashhur asar hisoblanadi.
4. "Kuch — adolatdadir" shiori uning davlat siyosatining bosh tamoyili bo'lgan.
5. Uning davrida ilm-fan, me'morchilik (Bibixonim, Go'ri Amir, Oqsaroy) va Buyuk Ipak yo'li savdosi yuksak darajada rivojlangan.`;
  }

  if (q.includes("logarifm")) {
    return `Logarifm nima? (Matematika):
Logarifm — bu "asosni nechanchi darajaga ko'tarsak, berilgan son chiqadi?" degan savolga javobdir.
Misol: log₂(8) = 3, chunki 2³ = 8.
Yana bir misol: log₁₀(100) = 2, chunki 10² = 100.`;
  }

  if (q.includes("nyuton")) {
    return `Nyutonning 2-qonuni (Fizika):
Jism oladigan tezlanish unga ta'sir qilayotgan kuchga to'g'ri proporsional va jism massasiga teskari proporsionaldir.
Formula: F = m · a (bu yerda F — kuch [N], m — massa [kg], a — tezlanish [m/s²]).
Misol: 4 kg jismga 20 N kuch ta'sir qilsa, tezlanish a = 20 / 4 = 5 m/s² bo'ladi.`;
  }

  if (q.includes("present simple") || q.includes("present continuous")) {
    return `Present Simple va Present Continuous farqi (Ingliz tili):
1. Present Simple — har kuni takrorlanadigan odatlar va faktlar uchun ishlatiladi.
   Misol: I study every day. (Men har kuni o'qiyman.)
2. Present Continuous — aynan HOZIR sodir bo'layotgan harakat uchun (am/is/are + V-ing).
   Misol: I am studying right now. (Men hozir o'qiyapman.)`;
  }

  return DEMO_ANSWERS[subject] || DEMO_ANSWERS.Matematika;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as AiTutorRequest;
    const subject = (body.subject || "Matematika").trim();
    const question = (body.question || "").trim();

    if (question.length < 3 || question.length > 1500) {
      return NextResponse.json(
        {
          error:
            "Savol kamida 3 ta va ko'pi bilan 1500 ta belgidan iborat bo'lishi kerak.",
        },
        { status: 400 }
      );
    }

    // MUHIM XAVFSIZLIK: API kalit faqat serverda o'qiladi, brauzerga hech qachon yuborilmaydi.
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey || apiKey.includes("SHU_YERGA_")) {
      const baseDemo = getSmartDemoAnswer(subject, question);
      return NextResponse.json({
        mode: "demo",
        answer: `${baseDemo}\n\n[Namuna rejimi]: Istalgan yangi savolga jonli AI javob berishi uchun .env.local fayliga GEMINI_API_KEY qo'shish kerak.`,
      });
    }

    const systemInstruction = `Sen Imron Yuksalish (imron-yuksalish.uz) platformasining professional AI ta'lim repetitorisan.
Faqat o'zbek tilida (lotin yozuvida), sodda, tushunarli va bosqichma-bosqich javob ber.
Tanlangan fan: ${subject}.
Javobni qisqa, aniq misollar bilan tushuntir.`;

    const geminiRes = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: `${systemInstruction}\n\nO'quvchi savoli: ${question}`,
                },
              ],
            },
          ],
        }),
      }
    );

    if (!geminiRes.ok) {
      return NextResponse.json(
        {
          error:
            "AI xizmatiga ulanishda vaqtinchalik xatolik yuz berdi. Keyinroq qayta urinib ko'ring.",
        },
        { status: 502 }
      );
    }

    const data = await geminiRes.json();
    const answerText =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Javob olishda kutilmagan xatolik yuz berdi.";

    return NextResponse.json({
      mode: "live",
      answer: answerText,
    });
  } catch {
    return NextResponse.json(
      { error: "So'rovni qayta ishlashda xatolik yuz berdi." },
      { status: 500 }
    );
  }
}
