import React, {useMemo, useState} from 'react';
import {ArrowRight, Binary, BookOpen, Cpu, Search} from 'lucide-react';
import {
  CS101_MODULES,
  CS101_UNITS,
  EXACT_SPECS,
  GOOGLE_OPERATORS,
  KEY_ABBREVIATIONS,
} from '../data/modules';
import {UnitId} from '../types/study';

interface NotesAndLabViewProps {
  onPracticeUnit: (unitId: UnitId) => void;
}

type SubTab = 'specs' | 'operators' | 'syllabus' | 'lab';

function toBin8(n: number): string {
  return (n & 0xff).toString(2).padStart(8, '0');
}

function toHex2(n: number): string {
  return (n & 0xff).toString(16).toUpperCase().padStart(2, '0');
}

export const NotesAndLabView: React.FC<NotesAndLabViewProps> = ({onPracticeUnit}) => {
  const [subTab, setSubTab] = useState<SubTab>('specs');
  const [search, setSearch] = useState('');

  // Interactive Lab state
  const [byteBits, setByteBits] = useState<number[]>([1, 0, 1, 0, 1, 0, 1, 0]);
  const [floatBits, setFloatBits] = useState<number[]>([0, 1, 1, 0, 1, 0, 1, 1]); // 01101011 = 2 3/4
  const [maskBits, setMaskBits] = useState<number[]>([1, 1, 0, 1, 1, 1, 1, 1]);
  const [bitOp, setBitOp] = useState<'AND' | 'OR' | 'XOR' | 'LSR' | 'ASR' | 'ROR'>('AND');

  const query = search.trim().toLowerCase();

  const filteredSpecs = useMemo(
    () =>
      EXACT_SPECS.filter(
        (s) =>
          !query ||
          s.label.toLowerCase().includes(query) ||
          s.value.toLowerCase().includes(query) ||
          s.moduleRange.toLowerCase().includes(query),
      ),
    [query],
  );

  const filteredAbbrs = useMemo(
    () =>
      KEY_ABBREVIATIONS.filter(
        (a) =>
          !query ||
          a.abbr.toLowerCase().includes(query) ||
          a.full.toLowerCase().includes(query) ||
          a.module.toLowerCase().includes(query),
      ),
    [query],
  );

  const filteredOperators = useMemo(
    () =>
      GOOGLE_OPERATORS.filter(
        (o) =>
          !query ||
          o.syntax.toLowerCase().includes(query) ||
          o.purpose.toLowerCase().includes(query) ||
          o.example.toLowerCase().includes(query),
      ),
    [query],
  );

  const filteredModules = useMemo(
    () =>
      CS101_MODULES.filter(
        (m) =>
          !query ||
          m.title.toLowerCase().includes(query) ||
          m.keyTakeaway.toLowerCase().includes(query) ||
          `m${m.id}` === query ||
          `module ${m.id}`.includes(query),
      ),
    [query],
  );

  const byteUnsigned = parseInt(byteBits.join(''), 2);
  const byteSigned = byteUnsigned >= 128 ? byteUnsigned - 256 : byteUnsigned;
  const maskUnsigned = parseInt(maskBits.join(''), 2);

  const bitOpResult = useMemo(() => {
    let res = 0;
    let note = '';
    if (bitOp === 'AND') {
      res = byteUnsigned & maskUnsigned;
      note = 'AND with 0 clears bits; AND with 1 preserves original bits.';
    } else if (bitOp === 'OR') {
      res = byteUnsigned | maskUnsigned;
      note = 'OR with 1 forces bits to 1; OR with 0 preserves original bits.';
    } else if (bitOp === 'XOR') {
      res = byteUnsigned ^ maskUnsigned;
      note = 'XOR with 1 inverts (complements) bits; XOR with 0 preserves bits.';
    } else if (bitOp === 'LSR') {
      res = byteUnsigned >>> 1;
      note = 'Logical Right Shift fills vacated leftmost bit with 0.';
    } else if (bitOp === 'ASR') {
      const signBit = byteUnsigned & 0x80;
      res = (byteUnsigned >>> 1) | signBit;
      note = 'Arithmetic Right Shift preserves the leftmost sign bit.';
    } else {
      const lsb = byteUnsigned & 1;
      res = (byteUnsigned >>> 1) | (lsb << 7);
      note = 'Right Circular Shift (Rotation) wraps the rightmost bit around to the MSB.';
    }
    return {bin: toBin8(res), hex: toHex2(res), dec: res, note};
  }, [byteUnsigned, maskUnsigned, bitOp]);

  const floatDecoded = useMemo(() => {
    const bitsStr = floatBits.join('');
    if (bitsStr === '00000000') {
      return {
        sign: '+',
        expRaw: 0,
        expVal: -4,
        mantissa: '0000',
        binaryMoved: '0',
        decimalText: '0 (Special all-zero pattern)',
      };
    }
    const sign = floatBits[0] === 0 ? '+' : '-';
    const expRaw = floatBits[1] * 4 + floatBits[2] * 2 + floatBits[3];
    const expVal = expRaw - 4; // Excess-4
    const mantBits = floatBits.slice(4);
    const mantStr = mantBits.join('');
    let mantVal = 0;
    for (let i = 0; i < 4; i++) {
      mantVal += mantBits[i] * Math.pow(2, -(i + 1));
    }
    const total = (floatBits[0] === 0 ? 1 : -1) * mantVal * Math.pow(2, expVal);

    // Format binary representation with shifted radix point
    let binaryMoved = `.${mantStr} × 2^${expVal}`;
    if (expVal >= 0 && expVal <= 4) {
      const intPart = mantStr.slice(0, expVal) || '0';
      const fracPart = mantStr.slice(expVal) || '0';
      binaryMoved = `${intPart}.${fracPart}`;
    } else if (expVal < 0) {
      binaryMoved = `0.${'0'.repeat(Math.abs(expVal))}${mantStr}`;
    }

    return {
      sign,
      expRaw,
      expVal,
      mantissa: mantStr,
      binaryMoved,
      decimalText: `${total}`,
    };
  }, [floatBits]);

  return (
    <div className="space-y-6">
      {/* Sub-navigation & Search */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
          {(
            [
              {id: 'specs', label: 'Exact Specs & Acronyms', icon: BookOpen},
              {id: 'operators', label: 'Google Operators', icon: Search},
              {id: 'syllabus', label: 'Modules 1–81 Map', icon: Cpu},
              {id: 'lab', label: 'Interactive Bit Lab', icon: Binary},
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  subTab === t.id
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {subTab !== 'lab' && (
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter notes or modules..."
              className="min-h-[40px] w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
        )}
      </div>

      {subTab === 'specs' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Must-Know Exact Numbers &amp; Specs (M1–81)
            </h2>
            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {filteredSpecs.map((item) => (
                <div key={item.label} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      {item.label}
                    </span>
                    <span className="font-mono text-sky-700 dark:text-sky-400">
                      {item.moduleRange}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-xs leading-relaxed text-slate-700 tabular-nums dark:text-slate-300">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              High-Yield Abbreviations
            </h2>
            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {filteredAbbrs.map((item) => (
                <div key={item.abbr} className="flex items-start justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                  <div>
                    <span className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {item.abbr}
                    </span>
                    <p className="text-xs text-slate-600 dark:text-slate-400">{item.full}</p>
                  </div>
                  <span className="shrink-0 font-mono text-xs text-slate-500 dark:text-slate-400">
                    {item.module}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {subTab === 'operators' && (
        <section className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Google Search Operators Cheat Sheet (Modules 3–8)
          </h2>
          <table className="mt-4 w-full min-w-[600px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <th className="py-2.5 pr-4 font-semibold">Operator Syntax</th>
                <th className="py-2.5 pr-4 font-semibold">Function</th>
                <th className="py-2.5 font-semibold">Exam Example</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredOperators.map((op) => (
                <tr key={op.syntax}>
                  <td className="py-3 pr-4 font-mono text-xs font-semibold text-sky-700 dark:text-sky-400">
                    {op.syntax}
                  </td>
                  <td className="py-3 pr-4 text-xs text-slate-700 dark:text-slate-300">
                    {op.purpose}
                  </td>
                  <td className="py-3 font-mono text-xs text-slate-600 dark:text-slate-400">
                    {op.example}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {subTab === 'syllabus' && (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            {CS101_UNITS.map((unit) => (
              <article
                key={unit.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="text-xs font-medium text-sky-700 dark:text-sky-400">
                    {unit.rangeLabel}
                  </div>
                  <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-slate-100">
                    {unit.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {unit.summary}
                  </p>
                  <ul className="mt-3 list-disc space-y-1 pl-4 text-xs text-slate-700 dark:text-slate-300">
                    {unit.examTopics.map((topic) => (
                      <li key={topic}>{topic}</li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onPracticeUnit(unit.id)}
                  className="mt-4 inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:border-sky-500 hover:bg-sky-50 hover:text-sky-900 dark:border-slate-700 dark:text-slate-200 dark:hover:border-sky-500 dark:hover:bg-sky-950/40"
                >
                  <span>Practice {unit.rangeLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </article>
            ))}
          </div>

          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Complete Modules 1–81 Index ({filteredModules.length} modules)
            </h2>
            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {filteredModules.map((mod) => (
                <div
                  key={mod.id}
                  className="flex flex-col justify-between gap-1 py-2.5 sm:flex-row sm:items-center sm:gap-4"
                >
                  <div className="min-w-0">
                    <span className="font-mono text-xs font-semibold text-sky-700 tabular-nums dark:text-sky-400">
                      M{String(mod.id).padStart(2, '0')}
                    </span>{' '}
                    <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {mod.title}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 sm:max-w-md sm:text-right dark:text-slate-400">
                    {mod.keyTakeaway}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {subTab === 'lab' && (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Interactive 8-Bit Byte, Hex, 2's Comp & Bitwise Lab */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              8-Bit Binary, Hex, 2&rsquo;s Complement &amp; Bitwise Lab
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Click any bit below to flip between 0 and 1 and test bitwise masking or shifts (Modules 11–13, 22–25, 38–39).
            </p>

            <div className="mt-4">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Input Byte (MSB &rarr; LSB)
              </div>
              <div className="mt-2 grid grid-cols-8 gap-1.5">
                {byteBits.map((bit, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      setByteBits((prev) => prev.map((b, i) => (i === idx ? (b ^ 1) : b)))
                    }
                    className={`min-h-[44px] rounded-lg border font-mono text-sm font-bold transition-colors ${
                      bit === 1
                        ? 'border-sky-600 bg-sky-600 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300'
                    }`}
                  >
                    {bit}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs tabular-nums dark:border-slate-800 dark:bg-slate-950">
              <div>
                <span className="block text-slate-500 dark:text-slate-400">Hexadecimal</span>
                <span className="mt-0.5 block text-sm font-bold text-slate-900 dark:text-slate-100">
                  0x{toHex2(byteUnsigned)}
                </span>
              </div>
              <div>
                <span className="block text-slate-500 dark:text-slate-400">Unsigned</span>
                <span className="mt-0.5 block text-sm font-bold text-slate-900 dark:text-slate-100">
                  {byteUnsigned}
                </span>
              </div>
              <div>
                <span className="block text-slate-500 dark:text-slate-400">2&rsquo;s Comp (8-bit)</span>
                <span className="mt-0.5 block text-sm font-bold text-slate-900 dark:text-slate-100">
                  {byteSigned}
                </span>
              </div>
            </div>

            <div className="mt-4">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Bit Mask (used for AND / OR / XOR)
              </div>
              <div className="mt-2 grid grid-cols-8 gap-1.5">
                {maskBits.map((bit, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      setMaskBits((prev) => prev.map((b, i) => (i === idx ? (b ^ 1) : b)))
                    }
                    className={`min-h-[40px] rounded-lg border font-mono text-xs font-bold transition-colors ${
                      bit === 1
                        ? 'border-slate-700 bg-slate-800 text-white dark:border-slate-400 dark:bg-slate-200 dark:text-slate-900'
                        : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
                    }`}
                  >
                    {bit}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {(['AND', 'OR', 'XOR', 'LSR', 'ASR', 'ROR'] as const).map((op) => (
                <button
                  key={op}
                  type="button"
                  onClick={() => setBitOp(op)}
                  className={`min-h-[38px] rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                    bitOp === op
                      ? 'bg-sky-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {op}
                </button>
              ))}
            </div>

            <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950">
              <div className="flex items-center justify-between font-mono text-sm font-bold text-slate-900 tabular-nums dark:text-slate-100">
                <span>Result: {bitOpResult.bin}</span>
                <span>0x{bitOpResult.hex} ({bitOpResult.dec})</span>
              </div>
              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">{bitOpResult.note}</p>
            </div>
          </section>

          {/* Interactive 8-Bit Floating-Point Lab (M27-28) */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              8-Bit Floating-Point Decoder (Modules 26–28)
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Standard CS101 layout: 1 Sign bit + 3 Excess-4 Exponent bits + 4 Mantissa bits.
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setFloatBits([0, 1, 1, 0, 1, 0, 1, 1])}
                className="min-h-[36px] rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Load 01101011 (2.75)
              </button>
              <button
                type="button"
                onClick={() => setFloatBits([1, 0, 1, 1, 1, 0, 0, 0])}
                className="min-h-[36px] rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Load 10111000 (-0.25)
              </button>
              <button
                type="button"
                onClick={() => setFloatBits([0, 0, 0, 0, 0, 0, 0, 0])}
                className="min-h-[36px] rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Load 00000000 (0)
              </button>
            </div>

            <div className="mt-4 grid grid-cols-8 gap-1.5">
              {floatBits.map((bit, idx) => {
                const fieldLabel = idx === 0 ? 'S' : idx <= 3 ? `E${4 - idx}` : `M${8 - idx}`;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      setFloatBits((prev) => prev.map((b, i) => (i === idx ? (b ^ 1) : b)))
                    }
                    className={`flex min-h-[54px] flex-col items-center justify-center rounded-lg border font-mono transition-colors ${
                      bit === 1
                        ? 'border-sky-600 bg-sky-600 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200'
                    }`}
                  >
                    <span className="text-[10px] opacity-75">{fieldLabel}</span>
                    <span className="text-sm font-bold">{bit}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 space-y-2.5 rounded-lg border border-slate-200 bg-slate-50 p-4 font-mono text-xs tabular-nums dark:border-slate-800 dark:bg-slate-950">
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">1. Sign Bit ({floatBits[0]}):</span>
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {floatDecoded.sign === '+' ? 'Positive (+)' : 'Negative (-)'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">2. Exponent (Excess-4):</span>
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {floatDecoded.expRaw} - 4 = {floatDecoded.expVal >= 0 ? `+${floatDecoded.expVal}` : floatDecoded.expVal}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">3. Mantissa (.{floatDecoded.mantissa}):</span>
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {floatDecoded.sign}{floatDecoded.binaryMoved}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2.5 text-sm font-bold text-sky-700 dark:border-slate-800 dark:text-sky-400">
                <span>Decoded Decimal Value:</span>
                <span>{floatDecoded.decimalText}</span>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
