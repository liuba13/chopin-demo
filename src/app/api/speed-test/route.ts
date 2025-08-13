import { NextResponse } from 'next/server';
import { Oracle, getAddress } from '@chopinframework/next';
import { 
  insertSpeedTest, 
  getSpeedTests, 
  isSqliteError, 
  SpeedTestPayload,
  haversineDistance
} from '../../../lib/database';

// ============== TYPES ==============

interface SpeedTestRequestBody {
  location: string;
  download_speed: number;
  upload_speed: number;
  ping: number;
  latitude: number | null;
  longitude: number | null;
  submission_id: string;
  location_mode?: 'auto' | 'manual';          // NEW 
  rating?: number | null;                         // NEW
}

// ============== UTILITY FUNCTIONS ==============

const validateAndGetAddress = async () => {
  try {
    const address = await getAddress();
    if (!address) {
      throw new Error('Unauthorized: no address');
    }
    return address;
  } catch {
    throw new Error('Unauthorized: could not get address');
  }
};

const validatePostInput = (body: SpeedTestRequestBody) => {
  const { location, download_speed, upload_speed, ping, latitude, longitude, submission_id, location_mode, rating } = body; // CHANGED
  
  if (!location || typeof location !== 'string' || location.trim() === '') {
    throw new Error('Invalid location provided');
  }
  if (typeof download_speed !== 'number' || download_speed < 0) {
    throw new Error('Invalid download speed');
  }
  if (typeof upload_speed !== 'number' || upload_speed < 0) {
    throw new Error('Invalid upload speed');
  }
  if (typeof ping !== 'number' || ping < 0) {
    throw new Error('Invalid ping value');
  }
  if ((latitude !== null && typeof latitude !== 'number') || (longitude !== null && typeof longitude !== 'number')) {
    throw new Error('Invalid coordinates provided');
  }
  if (!submission_id || typeof submission_id !== 'string') {
    throw new Error('Invalid submission ID provided');
  }
  
  if (rating !== undefined && rating !== null) {
    if (typeof rating !== 'number' || !Number.isFinite(rating) || rating < 1 || rating > 5) {
      throw new Error('Invalid rating (must be 1..5)');
    }
  }

  const mode: 'auto' | 'manual' = (location_mode === 'manual' ? 'manual' : 'auto'); // NEW (default auto)
  return { location, download_speed, upload_speed, ping, latitude, longitude, submission_id, location_mode: mode, rating: rating ?? null }; // CHANGED

};

const parseGetRequest = (searchParams: URLSearchParams) => {
  const location = searchParams.get('location');
  const showOnlyMyResults = searchParams.get('me') === 'true';
  const radius = searchParams.get('radius');
  const latitude = searchParams.get('latitude');
  const longitude = searchParams.get('longitude');
  const page = parseInt(searchParams.get('page') || '1', 10);
  const pageSize = parseInt(searchParams.get('pageSize') || '10', 10);
  const ratingMin = searchParams.get('ratingMin');              // NEW

 return { location, showOnlyMyResults, radius, latitude, longitude, page, pageSize, ratingMin }; // CHANGED
  };


// ============== API ROUTE HANDLERS ==============

export async function POST(request: Request) {
  try {
    const body = await request.json();
    console.log('POST /api/speed-test - Received body:', JSON.stringify(body, null, 2));
    
    const address = await validateAndGetAddress();
    console.log('POST /api/speed-test - Validated address:', address);
    
    // const { location, download_speed, upload_speed, ping, latitude, longitude, submission_id } = validatePostInput(body);
    const { location, download_speed, upload_speed, ping, latitude, longitude, submission_id, location_mode, rating } = validatePostInput(body); // CHANGED
    console.log('POST /api/speed-test - Validated input with submission_id:', submission_id);
    
    const submission_minute = new Date().toISOString().slice(0, 16);

    const notarizedResult = (await Oracle.notarize(async () => {
      const timestamp = await Oracle.now(); // This is in milliseconds
            return { 
        location, download_speed, upload_speed, ping, timestamp, address, latitude, longitude, 
        submission_minute, submission_id,
        location_mode, // NEW: include location_mode                                    
        rating         // NEW: include rating
      };
    })) as SpeedTestPayload;

    console.log('POST /api/speed-test - Notarized result with submission_id:', notarizedResult.submission_id);

    await insertSpeedTest(notarizedResult);
    console.log('POST /api/speed-test - Successfully inserted speed test');

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Error saving speed test:', error);
    
    if (isSqliteError(error) && error.code === 'SQLITE_CONSTRAINT') {
      return NextResponse.json({ error: 'This result has already been submitted.' }, { status: 409 });
    }

    if (error instanceof Error) {
      if (error.message.includes('Unauthorized')) {
        return NextResponse.json({ error: error.message }, { status: 401 });
      }
      if (error.message.includes('Invalid')) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
    }

    return NextResponse.json({ error: 'Failed to save speed test results' }, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const { location, showOnlyMyResults, radius, latitude, longitude, page, pageSize, ratingMin } = parseGetRequest(searchParams); // CHANGED

    const whereClauses: string[] = [];
    const params: (string | number)[] = [];

    if (showOnlyMyResults) {
      try {
        const address = await getAddress();
        if (address) {
          whereClauses.push('address = ?');
          params.push(address);
        } else {
          return NextResponse.json({ results: [], pagination: { page, pageSize, totalResults: 0, totalPages: 0 } });
        }
      } catch {
        return NextResponse.json({ error: 'Unauthorized: could not get address' }, { status: 401 });
      }
    }

    if (location) {
      whereClauses.push('location LIKE ?');
      params.push(`%${location}%`);
    }

    // NEW: Filter by rating if provided
    if (ratingMin) {
      const min = Math.max(1, Math.min(5, parseInt(ratingMin, 10)));
      whereClauses.push('rating >= ?');
      params.push(min);
    } 

    const whereString = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';
    const allResults = await getSpeedTests(whereString, params);

    let filteredResults = allResults;
    if (radius && latitude && longitude) {
      const lat = parseFloat(latitude);
      const lon = parseFloat(longitude);
      const rad = parseFloat(radius);
      filteredResults = allResults.filter(result => 
        result.latitude !== null && result.longitude !== null &&
        haversineDistance(result.latitude, result.longitude, lat, lon) <= rad
      );
    }
    
    const offset = (page - 1) * pageSize;
    const totalResults = filteredResults.length;
    const totalPages = Math.ceil(totalResults / pageSize);
    const paginatedResults = filteredResults.slice(offset, offset + pageSize);

    return NextResponse.json({ results: paginatedResults, pagination: { page, pageSize, totalResults, totalPages } });
  } catch (error) {
    console.error('Error fetching speed tests:', error);
    return NextResponse.json({ error: 'Failed to fetch speed test results' }, { status: 500 });
  }
}
