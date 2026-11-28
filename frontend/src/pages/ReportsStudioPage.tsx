import React, { useState, useEffect } from 'react';
import { LocationItem, GeneratedReportItem } from '../types/weather';
import { generateReport, fetchReportsList } from '../services/api';
import {
  FileText,
  Download,
  FileSpreadsheet,
  FileCode,
} from 'lucide-react';

interface ReportsStudioPageProps {
  location: LocationItem;
}

export const ReportsStudioPage: React.FC<ReportsStudioPageProps> = ({ location }) => {
  const [reportType, setReportType] = useState('monthly');
  const [exportFormat, setExportFormat] = useState<'pdf' | 'excel' | 'csv'>('pdf');
  const [startDate, setStartDate] = useState('2025-05-01');
  const [endDate, setEndDate] = useState('2025-05-15');
  const [notes, setNotes] = useState('Operational verification for meteorological decisioning.');
  const [generating, setGenerating] = useState(false);
  const [pastReports, setPastReports] = useState<GeneratedReportItem[]>([]);

  const loadPastReports = async () => {
    try {
      const list = await fetchReportsList();
      setPastReports(list);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadPastReports();
  }, []);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await generateReport({
        city_name: location.name,
        latitude: location.latitude,
        longitude: location.longitude,
        report_type: reportType,
        start_date: startDate,
        end_date: endDate,
        export_format: exportFormat,
        notes,
      });
      await loadPastReports();

      // Automatically trigger download
      window.open(res.download_url, '_blank');
    } catch (err: any) {
      alert(`Report generation failed: ${err.message}`);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-[1800px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#18324B] gap-3">
        <div>
          <h2 className="text-xl font-black text-[#EDF5FF] flex items-center gap-2">
            <FileText className="text-[#20D9E8]" size={24} />
            Meteorological Reports Studio & Document Synthesis
          </h2>
          <p className="text-xs text-[#91A5BB]">
            Produce publication-ready PDF dossiers, formatted Excel workbooks, and RFC4180 CSV records
          </p>
        </div>

        <div className="text-xs font-mono text-[#91A5BB] bg-[#0B192B] px-3 py-1.5 rounded-lg border border-[#18324B]">
          TARGET STATION // <span className="text-[#20D9E8] font-bold">{location.name}</span>
        </div>
      </div>

      {/* Report Configuration Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Controls (7 Cols) */}
        <div className="lg:col-span-7 meteo-panel rounded-xl p-6 border border-[#18324B] space-y-5">
          <div className="text-xs font-mono text-[#20D9E8] uppercase tracking-wider font-bold">
            1. REPORT CONFIGURATION
          </div>

          {/* Report Type Selector */}
          <div>
            <label className="block text-xs font-semibold text-[#EDF5FF] mb-2">
              Report Typology
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {[
                { id: 'daily', label: 'Daily Weather Brief' },
                { id: 'weekly', label: 'Weekly Synoptic' },
                { id: 'monthly', label: 'Monthly Climate' },
                { id: 'annual', label: 'Annual Reanalysis' },
                { id: 'historical', label: 'Historical Anomaly' },
                { id: 'comparison', label: 'Station Cross-Match' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setReportType(t.id)}
                  className={`px-3 py-2 rounded-lg border text-xs font-medium transition-all text-left ${
                    reportType === t.id
                      ? 'bg-[#20D9E8]/20 border-[#20D9E8] text-[#20D9E8]'
                      : 'bg-[#081426] border-[#18324B] text-[#91A5BB] hover:text-[#EDF5FF]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Date Range Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#EDF5FF] mb-1.5">
                Observation Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-[#081426] border border-[#18324B] rounded-lg px-3 py-2 text-xs text-[#EDF5FF] outline-none focus:border-[#20D9E8]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#EDF5FF] mb-1.5">
                Observation End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full bg-[#081426] border border-[#18324B] rounded-lg px-3 py-2 text-xs text-[#EDF5FF] outline-none focus:border-[#20D9E8]"
              />
            </div>
          </div>

          {/* Export Format Selector */}
          <div>
            <label className="block text-xs font-semibold text-[#EDF5FF] mb-2">
              Export Specification
            </label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { id: 'pdf', label: 'PDF Document', desc: 'Vector typography & charts', icon: <FileText size={18} /> },
                { id: 'excel', label: 'Excel Workbook', desc: 'Formatted XLSX sheets', icon: <FileSpreadsheet size={18} /> },
                { id: 'csv', label: 'CSV Dataset', desc: 'Normalized raw records', icon: <FileCode size={18} /> },
              ].map((fmt) => (
                <button
                  key={fmt.id}
                  type="button"
                  onClick={() => setExportFormat(fmt.id as any)}
                  className={`p-3 rounded-xl border flex flex-col items-center justify-center text-center transition-all ${
                    exportFormat === fmt.id
                      ? 'bg-[#20D9E8]/20 border-[#20D9E8] text-[#20D9E8] shadow-[0_0_12px_rgba(32,217,232,0.2)]'
                      : 'bg-[#081426] border-[#18324B] text-[#91A5BB] hover:text-[#EDF5FF]'
                  }`}
                >
                  <div className="mb-1.5">{fmt.icon}</div>
                  <div className="text-xs font-bold text-[#EDF5FF]">{fmt.label}</div>
                  <div className="text-[9px] text-[#57708C] mt-0.5">{fmt.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Analyst Operational Notes */}
          <div>
            <label className="block text-xs font-semibold text-[#EDF5FF] mb-1.5">
              Analyst Disclosures & Operational Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-[#081426] border border-[#18324B] rounded-lg p-2.5 text-xs text-[#EDF5FF] outline-none focus:border-[#20D9E8]"
              placeholder="Add optional operational context..."
            />
          </div>

          {/* Generate Button */}
          <button
            onClick={handleGenerate}
            disabled={generating}
            className="w-full py-3 bg-gradient-to-r from-[#20D9E8] via-[#299CFF] to-[#9A65F5] hover:opacity-90 text-[#050B16] font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-[0_0_20px_rgba(32,217,232,0.3)] disabled:opacity-50 flex items-center justify-center space-x-2 cursor-pointer"
          >
            {generating ? (
              <>
                <span className="w-4 h-4 border-2 border-[#050B16] border-t-transparent rounded-full animate-spin" />
                <span>COMPILING METEOROLOGICAL DOSSIER...</span>
              </>
            ) : (
              <>
                <Download size={16} />
                <span>GENERATE & DOWNLOAD {exportFormat.toUpperCase()} REPORT</span>
              </>
            )}
          </button>
        </div>

        {/* Previously Generated Archives (5 Cols) */}
        <div className="lg:col-span-5 meteo-panel rounded-xl p-6 border border-[#18324B] space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-[#91A5BB] uppercase font-bold">
              REPORT REGISTRY & DOWNLOAD VAULT
            </span>
            <span className="text-[10px] font-mono text-[#20D9E8]">{pastReports.length} Archives</span>
          </div>

          <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1 scrollbar-thin">
            {pastReports.length > 0 ? (
              pastReports.map((r) => (
                <div
                  key={r.id}
                  className="bg-[#081426] p-3 rounded-lg border border-[#18324B] flex items-center justify-between hover:border-[#20D9E8]/40 transition-colors"
                >
                  <div className="truncate mr-3">
                    <div className="text-xs font-semibold text-[#EDF5FF] truncate">
                      {r.city_name} — {r.report_type.toUpperCase()}
                    </div>
                    <div className="text-[10px] text-[#57708C] font-mono mt-0.5">
                      {r.start_date} to {r.end_date} • {(r.file_size_bytes / 1024).toFixed(1)} KB
                    </div>
                  </div>

                  <a
                    href={r.download_url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 bg-[#20D9E8]/10 hover:bg-[#20D9E8]/20 text-[#20D9E8] rounded-lg border border-[#20D9E8]/30 transition-colors"
                    title="Download Report File"
                  >
                    <Download size={14} />
                  </a>
                </div>
              ))
            ) : (
              <div className="text-center py-12 text-xs text-[#57708C] font-mono">
                No past reports generated yet. Configure and generate your first report above.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
