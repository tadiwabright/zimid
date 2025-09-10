const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

const sql = neon(process.env.DATABASE_URL);

async function testFormatApplicationType() {
  try {
    console.log(
      '=== TESTING formatApplicationType FUNCTION WITH NULL VALUES ==='
    );

    // Test the logic that would be in the frontend
    const formatApplicationType = (type) => {
      if (!type) return 'eID Application';
      return type
        .split('_')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
    };

    const formatApplicationTypeWithFallback = (application_type, type) => {
      return formatApplicationType(application_type || type);
    };

    // Test with sample data from our database
    const testApplications = [
      { application_type: null, type: 'renewal' },
      { application_type: null, type: 'first-time' },
      { application_type: null, type: null }, // Edge case
      { application_type: 'id_renewal', type: 'renewal' }, // If application_type was populated
    ];

    console.log('Testing formatApplicationType with various inputs:');
    testApplications.forEach((app, index) => {
      const result = formatApplicationTypeWithFallback(
        app.application_type,
        app.type
      );
      console.log(
        `${index + 1}. application_type: ${app.application_type}, type: ${app.type} => "${result}"`
      );
    });
  } catch (error) {
    console.error('Error:', error.message);
  }
}

testFormatApplicationType();
