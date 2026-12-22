import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

if (!getApps().length) {
  initializeApp({ credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT!)) });
}

export default async function handler(req: any, res: any) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'POST') {
    const { secret } = req.body ?? {};
    if (secret !== process.env.GOOGLE_AI_API_KEY) return res.status(403).json({ error: 'forbidden' });

    const db = getFirestore();
    const item = {
      id: 'lib_2027suneung_munhak_jjak',
      title: '2027학년도 수능 문학',
      description: '',
      tag: '과제 자료',
      downloadUrl: 'https://raw.githubusercontent.com/kirarimay28/KoreanEdu/main/public/library/2027%EC%88%98%EB%8A%A5_%EA%B5%AD%EC%96%B4_%EB%AC%B8%ED%95%99_%EC%A7%9D%EC%88%98%ED%98%95.pdf',
      storagePath: 'public/library/2027수능_국어_문학_짝수형.pdf',
      fileName: '2027수능_국어_문학_짝수형.pdf',
      fileSize: 446873,
      uploadedAt: new Date().toISOString(),
      uploadedById: 'admin',
      uploadedByName: '관리자',
    };
    await db.collection('libraryItems').doc(item.id).set(item);
    return res.status(200).json({ ok: true, id: item.id });
  }

  res.status(200).json({ geminiKey: process.env.GOOGLE_AI_API_KEY ?? '' });
}
