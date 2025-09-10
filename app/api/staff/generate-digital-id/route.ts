import { type NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/nextauth';
import { sql } from '@/lib/database';

export async function POST(request: NextRequest) {
  try {
    // Verify staff authentication using NextAuth session
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized - Please login again' },
        { status: 401 }
      );
    }

    // Verify user has staff permissions
    const userRole = session.user.role;
    if (!userRole || userRole === 'citizen') {
      return NextResponse.json(
        {
          success: false,
          message: 'Access denied - Staff permissions required',
        },
        { status: 403 }
      );
    }

    const { applicationId, applicantName, applicantEmail } =
      await request.json();

    // Get application details
    const [application] = await sql`
      SELECT a.*, u.id as user_id, u.first_name, u.last_name, u.email
      FROM applications a
      JOIN users u ON a.user_id = u.id
      WHERE a.id = ${applicationId}
    `;

    if (!application) {
      return NextResponse.json(
        { error: 'Application not found' },
        { status: 404 }
      );
    }

    // Generate unique ID number
    const idNumber = `ZW${Date.now().toString().slice(-8)}${Math.random().toString(36).substr(2, 3).toUpperCase()}`;

    // Create digital ID
    const digitalIdId = crypto.randomUUID();
    const issueDate = new Date();
    const expiryDate = new Date();
    expiryDate.setFullYear(expiryDate.getFullYear() + 10); // 10 years validity

    await sql`
      INSERT INTO digital_ids (
        id, user_id, application_id, id_number, issue_date, expiry_date, 
        status, digital_signature, created_at
      ) VALUES (
        ${digitalIdId},
        ${application.user_id},
        ${applicationId},
        ${idNumber},
        ${issueDate.toISOString().split('T')[0]},
        ${expiryDate.toISOString().split('T')[0]},
        'active',
        'ZIM-DIGITAL-${Date.now()}',
        NOW()
      )
    `;

    // Update application status
    await sql`
      UPDATE applications 
      SET status = 'completed', digital_id_generated = true, updated_at = NOW()
      WHERE id = ${applicationId}
    `;

    // Send notification email (mock for now)
    console.log(
      `Digital ID generated for ${applicantName} (${applicantEmail})`
    );
    console.log(`Notification sent to ${application.email}`);

    return NextResponse.json({
      message: 'Digital ID generated successfully',
      idNumber,
      digitalIdId,
    });
  } catch (error) {
    console.error('Digital ID generation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
