import { NextResponse } from 'next/server';
import { verifyAdminSession } from '@/lib/auth';
import {
  deleteImageFromFirebase,
  listImagesFromFirebase,
  normalizeFolder,
  uploadImageToFirebase,
} from '@/lib/storage';

export async function GET(request: Request) {
  const isAuth = await verifyAdminSession();
  if (!isAuth) {
    return NextResponse.json({ error: 'İcazə verilmədi' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const folderParam = searchParams.get('folder');
  const folder = folderParam ? normalizeFolder(folderParam) : undefined;

  const result = await listImagesFromFirebase(folder);
  return NextResponse.json(result);
}

export async function POST(request: Request) {
  const isAuth = await verifyAdminSession();
  if (!isAuth) {
    return NextResponse.json({ error: 'İcazə verilmədi' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const folder = normalizeFolder(formData.get('folder')?.toString());

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Şəkil faylı seçilməyib' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const image = await uploadImageToFirebase(
      new Uint8Array(arrayBuffer),
      file.name,
      file.type,
      folder
    );

    return NextResponse.json({ success: true, image });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Şəkil yüklənərkən xəta baş verdi';
    console.error('Firebase upload error:', err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const isAuth = await verifyAdminSession();
  if (!isAuth) {
    return NextResponse.json({ error: 'İcazə verilmədi' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const fullPath = searchParams.get('path');

    if (!fullPath) {
      return NextResponse.json({ error: 'Fayl yolu göstərilməyib' }, { status: 400 });
    }

    await deleteImageFromFirebase(fullPath);
    return NextResponse.json({ success: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Şəkil silinərkən xəta baş verdi';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
