import { NextResponse } from 'next/server';
import { exportUserData } from '@/lib/export';
import { promises as fs } from 'fs';

export async function GET() {
  try {
    const filePath = await exportUserData();
    const fileContent = await fs.readFile(filePath);
    const fileName = filePath.split('/').pop() ?? 'export.json';

    return new NextResponse(fileContent, {
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="${fileName}"`,
      },
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Export failed:', error);
    return NextResponse.json(
      { error: '导出失败,请稍后重试' },
      { status: 500 }
    );
  }
}