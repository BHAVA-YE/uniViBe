import { useState } from "react";
import AppShell from "@/components/AppShell";
import SectionHeading from "@/components/SectionHeading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Trash2, Calculator } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Course {
  id: string;
  name: string;
  credits: number;
  grade: string;
}

const GRADE_POINTS: Record<string, number> = {
  O: 10,
  "A+": 9,
  A: 8,
  "B+": 7,
  B: 6,
  C: 5,
  D: 4,
  E: 0,
};

export default function CGPACalculator() {
  const [courses, setCourses] = useState<Course[]>([
    { id: "1", name: "", credits: 3, grade: "O" },
  ]);

  const addCourse = () => {
    setCourses([
      ...courses,
      { id: Math.random().toString(36).substr(2, 9), name: "", credits: 3, grade: "O" },
    ]);
  };

  const removeCourse = (id: string) => {
    if (courses.length > 1) {
      setCourses(courses.filter((c) => c.id !== id));
    }
  };

  const updateCourse = (id: string, field: keyof Course, value: string | number) => {
    setCourses(
      courses.map((c) => (c.id === id ? { ...c, [field]: value } : c))
    );
  };

  const totalCredits = courses.reduce((sum, c) => sum + Number(c.credits || 0), 0);
  const totalPoints = courses.reduce(
    (sum, c) => sum + Number(c.credits || 0) * (GRADE_POINTS[c.grade] || 0),
    0
  );
  const cgpa = totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : "0.00";

  return (
    <AppShell>
      <SectionHeading
        eyebrow="Tools"
        title={
          <>
            CGPA <span className="uvb-gradient-text">Calculator</span>
          </>
        }
        description="Track your academic progress with our simple grade point average tool."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="uvb-card uvb-grain rounded-2xl p-5 sm:p-6">
            <div className="space-y-4">
              {courses.map((course, index) => (
                <div key={course.id} className="flex flex-wrap items-end gap-3 rounded-xl border border-white/5 bg-white/5 p-4 sm:flex-nowrap">
                  <div className="flex-1 min-w-[150px]">
                    <label className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-white/40">Course Name</label>
                    <Input
                      value={course.name}
                      onChange={(e) => updateCourse(course.id, "name", e.target.value)}
                      placeholder={`Course ${index + 1}`}
                      className="mt-1 h-10 rounded-lg border-white/10 bg-white/5"
                      data-testid={`input-course-name-${index}`}
                    />
                  </div>
                  <div className="w-24">
                    <label className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-white/40">Credits</label>
                    <Input
                      type="number"
                      value={course.credits}
                      onChange={(e) => updateCourse(course.id, "credits", Number(e.target.value))}
                      className="mt-1 h-10 rounded-lg border-white/10 bg-white/5"
                      data-testid={`input-course-credits-${index}`}
                    />
                  </div>
                  <div className="w-32">
                    <label className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-white/40">Grade</label>
                    <Select
                      value={course.grade}
                      onValueChange={(val) => updateCourse(course.id, "grade", val)}
                    >
                      <SelectTrigger className="mt-1 h-10 rounded-lg border-white/10 bg-white/5">
                        <SelectValue placeholder="Grade" />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.keys(GRADE_POINTS).map((g) => (
                          <SelectItem key={g} value={g}>
                            {g} ({GRADE_POINTS[g]})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeCourse(course.id)}
                    className="h-10 w-10 text-destructive hover:bg-destructive/10"
                    data-testid={`button-remove-course-${index}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>

            <Button
              variant="secondary"
              onClick={addCourse}
              className="mt-6 w-full rounded-xl border border-white/10 bg-white/5 text-white/90"
              data-testid="button-add-course"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Course
            </Button>
          </div>
        </div>

        <div className="lg:col-span-4">
          <div className="uvb-card uvb-grain rounded-2xl p-6 text-center border-primary/20 bg-primary/5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/20 mx-auto mb-4">
              <Calculator className="h-6 w-6 text-primary" />
            </div>
            <div className="text-sm font-bold text-white/60 uppercase tracking-widest">Your Current CGPA</div>
            <div className="mt-2 text-6xl font-black uvb-gradient-text tracking-tighter">
              {cgpa}
            </div>
            <div className="mt-6 grid grid-cols-2 gap-4 border-t border-white/10 pt-6">
              <div>
                <div className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-white/40">Total Credits</div>
                <div className="mt-1 text-xl font-bold">{totalCredits}</div>
              </div>
              <div>
                <div className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-white/40">Total Points</div>
                <div className="mt-1 text-xl font-bold">{totalPoints.toFixed(1)}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
