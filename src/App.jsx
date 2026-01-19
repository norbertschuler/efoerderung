import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function FoerdercheckApp() {
  const [income, setIncome] = useState(0);
  const [children, setChildren] = useState(0);
  const [vehicleType, setVehicleType] = useState("BEV");
  const [range, setRange] = useState(0);
  const [hold36, setHold36] = useState(true);
  const [licenseDate, setLicenseDate] = useState(true);
  const [result, setResult] = useState(null);

  const calculateFunding = () => {
    if (!hold36) {
      setResult({ total: 0, reason: "Mindesthaltedauer von 36 Monaten nicht erfüllt." });
      return;
    }

    if (!licenseDate) {
      setResult({ total: 0, reason: "Förderung erst mit Zulassung ab dem 1. Januar 2026." });
      return;
    }

    let base = 0;

    if (vehicleType === "BEV") base = 3000;
    if (vehicleType === "PHEV" || vehicleType === "REEV") {
      if (range >= 80) base = 1500;
      else {
        setResult({ total: 0, reason: "Hybridfahrzeuge benötigen mindestens 80 km elektrische Reichweite." });
        return;
      }
    }

    let threshold = 80000 + Math.min(children, 2) * 5000
    if (income > threshold) {
      setResult({ total: 0, reason: "Förderobergrenze überschritten." });
      return;
    }

    let incomeBonus = 0;
    if (income < 40000) incomeBonus = 2000;
    else if (income < 60000) incomeBonus = 1000;

    let childBonus = Math.min(children, 2) * 500;

    const total = base + incomeBonus + childBonus;

    setResult({ base, incomeBonus, childBonus, total });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="max-w-xl w-full shadow-xl rounded-2xl">
        <CardContent className="space-y-6 p-6">
          <h1 className="text-2xl font-semibold">E‑Auto‑Fördercheck Deutschland</h1>

          <div className="space-y-2">
            <label>Zu versteuerndes Jahreseinkommen (€)</label>
            <Input type="number" value={income} onChange={(e) => setIncome(Number(e.target.value))} />
          </div>

          <div className="space-y-2">
            <label>Anzahl Kinder im Haushalt</label>
            <Input type="number" min={0} value={children} onChange={(e) => setChildren(Number(e.target.value))} />
          </div>

          <div className="space-y-2">
            <label>Fahrzeugtyp</label>
            <Select value={vehicleType} onValueChange={setVehicleType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="BEV">Batterie‑Elektroauto (BEV)</SelectItem>
                <SelectItem value="PHEV">Plug‑in‑Hybrid (PHEV)</SelectItem>
                <SelectItem value="REEV">Range‑Extender (REEV)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {(vehicleType === "PHEV" || vehicleType === "REEV") && (
            <div className="space-y-2">
              <label>Elektrische Reichweite (km)</label>
              <Input type="number" value={range} onChange={(e) => setRange(Number(e.target.value))} />
            </div>
          )}

          <div className="space-y-2">
            <label>Mindesthaltedauer 36 Monate?</label>
            <Select value={hold36 ? "yes" : "no"} onValueChange={(v) => setHold36(v === "yes")}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="yes">Ja</SelectItem>
                <SelectItem value="no">Nein</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label>Zulassung ab dem 1. Januar 2026?</label>
            <Select value={licenseDate ? "yes" : "no"} onValueChange={(v) => setLicenseDate(v === "yes")}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="yes">Ja</SelectItem>
                <SelectItem value="no">Nein</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button className="w-full" onClick={calculateFunding}>Förderung berechnen</Button>

          {result && (
            <div className="mt-4 p-4 bg-gray-100 rounded-xl space-y-2">
              {result.reason ? (
                <p className="text-red-600">{result.reason}</p>
              ) : (
                <>
                  <p>Basisförderung: {result.base} €</p>
                  <p>Einkommensbonus: {result.incomeBonus} €</p>
                  <p>Kinderbonus: {result.childBonus} €</p>
                  <hr />
                  <p className="text-lg font-semibold">Gesamtförderung: {result.total} €</p>
                </>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
