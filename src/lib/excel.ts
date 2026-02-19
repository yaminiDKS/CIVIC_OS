import * as XLSX from 'xlsx';
import path from 'path';
import fs from 'fs';

const DB_FILE = path.join(process.cwd(), 'CivicOS_Database.xlsx');

export interface LoginLog {
    timestamp: string;
    phone: string;
    role: string;
}

export interface ComplaintLog {
    timestamp: string;
    ticketId: string;
    userId: string;
    type: string;
    severity: number;
    location: string;
    description: string;
}

function getWorkbook(): XLSX.WorkBook {
    if (fs.existsSync(DB_FILE)) {
        const fileBuffer = fs.readFileSync(DB_FILE);
        return XLSX.read(fileBuffer, { type: 'buffer' });
    } else {
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet([]), 'Logins');
        XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet([]), 'Complaints');
        return wb;
    }
}

function saveWorkbook(wb: XLSX.WorkBook) {
    XLSX.writeFile(wb, DB_FILE);
}

export function logLogin(data: LoginLog) {
    const wb = getWorkbook();
    const sheetName = 'Logins';
    let ws = wb.Sheets[sheetName];

    if (!ws) {
        ws = XLSX.utils.json_to_sheet([]);
        XLSX.utils.book_append_sheet(wb, ws, sheetName);
    }

    const existingData = XLSX.utils.sheet_to_json<LoginLog>(ws);
    existingData.push(data);

    const newWs = XLSX.utils.json_to_sheet(existingData);
    wb.Sheets[sheetName] = newWs;

    saveWorkbook(wb);
}

export function logComplaint(data: ComplaintLog) {
    const wb = getWorkbook();
    const sheetName = 'Complaints';
    let ws = wb.Sheets[sheetName];

    if (!ws) {
        ws = XLSX.utils.json_to_sheet([]);
        XLSX.utils.book_append_sheet(wb, ws, sheetName);
    }

    const existingData = XLSX.utils.sheet_to_json<ComplaintLog>(ws);
    existingData.push(data);

    const newWs = XLSX.utils.json_to_sheet(existingData);
    wb.Sheets[sheetName] = newWs;

    saveWorkbook(wb);
}
