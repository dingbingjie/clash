"use client";

import { Field, inputClass } from "./Field";

export interface ChildAndGuardianValues {
  childName: string;
  childAgeMonths: string;
  gradeLevel:
    | ""
    | "preschool"
    | "grade1"
    | "grade2"
    | "grade3"
    | "grade4"
    | "grade5"
    | "grade6"
    | "junior1"
    | "junior2"
    | "junior3"
    | "other";
  custodyStatus:
    | ""
    | "left_behind_both"
    | "left_behind_one"
    | "fact_orphan"
    | "institution"
    | "low_income"
    | "disability_family"
    | "major_illness"
    | "other";
  caregiver:
    | ""
    | "grandparents"
    | "relative"
    | "institution"
    | "self"
    | "parent_single"
    | "other";
  guardianName: string;
  guardianPhone: string;
  guardianIdCard: string;
  province: string;
  city: string;
}

export const initialChildGuardian: ChildAndGuardianValues = {
  childName: "",
  childAgeMonths: "",
  gradeLevel: "",
  custodyStatus: "",
  caregiver: "",
  guardianName: "",
  guardianPhone: "",
  guardianIdCard: "",
  province: "",
  city: "",
};

const gradeOptions: {
  v: Exclude<ChildAndGuardianValues["gradeLevel"], "">;
  label: string;
}[] = [
  { v: "preschool", label: "学前（幼儿园 / 学前班）" },
  { v: "grade1", label: "小学 1 年级" },
  { v: "grade2", label: "小学 2 年级" },
  { v: "grade3", label: "小学 3 年级" },
  { v: "grade4", label: "小学 4 年级" },
  { v: "grade5", label: "小学 5 年级" },
  { v: "grade6", label: "小学 6 年级" },
  { v: "junior1", label: "初中 1 年级" },
  { v: "junior2", label: "初中 2 年级" },
  { v: "junior3", label: "初中 3 年级" },
  { v: "other", label: "其他 / 休学中" },
];

const custodyOptions: {
  v: Exclude<ChildAndGuardianValues["custodyStatus"], "">;
  label: string;
}[] = [
  { v: "left_behind_both", label: "留守儿童 · 父母双方外出 ≥ 6 个月" },
  { v: "left_behind_one", label: "留守儿童 · 单方外出" },
  { v: "fact_orphan", label: "事实无人抚养（双亡 / 服刑 / 失联 / 重病）" },
  { v: "institution", label: "机构孤儿（儿童福利院在册）" },
  { v: "low_income", label: "低保 / 建档立卡困境家庭" },
  { v: "disability_family", label: "家有残疾成员的困境家庭" },
  { v: "major_illness", label: "大病家庭" },
  { v: "other", label: "其他隐性困境（通道③ 详述）" },
];

const caregiverOptions: {
  v: Exclude<ChildAndGuardianValues["caregiver"], "">;
  label: string;
}[] = [
  { v: "grandparents", label: "祖辈（爷爷 / 奶奶 / 外公 / 外婆）" },
  { v: "relative", label: "其他亲属（舅姑 / 姨叔等）" },
  { v: "parent_single", label: "单亲（留守家庭中的一方）" },
  { v: "institution", label: "儿童福利院 / 寄宿学校" },
  { v: "self", label: "自我照管（大童）" },
  { v: "other", label: "其他" },
];

interface Props {
  values: ChildAndGuardianValues;
  onChange: <K extends keyof ChildAndGuardianValues>(
    k: K,
    v: ChildAndGuardianValues[K]
  ) => void;
  errors: Partial<Record<keyof ChildAndGuardianValues, string>>;
}

export function ChildAndGuardianFields({ values, onChange, errors }: Props) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Field
        label="孩子姓名"
        htmlFor="childName"
        required
        error={errors.childName}
      >
        <input
          id="childName"
          className={inputClass(!!errors.childName)}
          value={values.childName}
          onChange={(e) => onChange("childName", e.target.value)}
          maxLength={40}
          placeholder="如：小鹏"
        />
      </Field>

      <Field
        label="孩子月龄"
        htmlFor="childAgeMonths"
        required
        hint="1–18 岁均可，按月计算（例：10 岁 = 120）"
        error={errors.childAgeMonths}
      >
        <input
          id="childAgeMonths"
          className={inputClass(!!errors.childAgeMonths)}
          value={values.childAgeMonths}
          onChange={(e) => onChange("childAgeMonths", e.target.value)}
          inputMode="numeric"
          placeholder="如：120"
        />
      </Field>

      <Field label="在读学段" required error={errors.gradeLevel}>
        <select
          className={inputClass(!!errors.gradeLevel)}
          value={values.gradeLevel}
          onChange={(e) =>
            onChange(
              "gradeLevel",
              e.target.value as ChildAndGuardianValues["gradeLevel"]
            )
          }
        >
          <option value="">请选择</option>
          {gradeOptions.map((it) => (
            <option key={it.v} value={it.v}>
              {it.label}
            </option>
          ))}
        </select>
      </Field>

      <Field
        label="监护状况"
        required
        hint="仅用于公益身份认定，不会展示给孩子 / 老师 / 志愿者"
        error={errors.custodyStatus}
      >
        <select
          className={inputClass(!!errors.custodyStatus)}
          value={values.custodyStatus}
          onChange={(e) =>
            onChange(
              "custodyStatus",
              e.target.value as ChildAndGuardianValues["custodyStatus"]
            )
          }
        >
          <option value="">请选择</option>
          {custodyOptions.map((it) => (
            <option key={it.v} value={it.v}>
              {it.label}
            </option>
          ))}
        </select>
      </Field>

      <Field
        label="主要照料人"
        required
        className="sm:col-span-2"
        error={errors.caregiver}
      >
        <select
          className={inputClass(!!errors.caregiver)}
          value={values.caregiver}
          onChange={(e) =>
            onChange(
              "caregiver",
              e.target.value as ChildAndGuardianValues["caregiver"]
            )
          }
        >
          <option value="">请选择</option>
          {caregiverOptions.map((it) => (
            <option key={it.v} value={it.v}>
              {it.label}
            </option>
          ))}
        </select>
      </Field>

      <Field
        label="监护人 / 登记人姓名"
        htmlFor="guardianName"
        required
        hint="可以是父母、祖辈、儿童主任、福利院工作人员"
        error={errors.guardianName}
      >
        <input
          id="guardianName"
          className={inputClass(!!errors.guardianName)}
          value={values.guardianName}
          onChange={(e) => onChange("guardianName", e.target.value)}
          maxLength={40}
        />
      </Field>

      <Field
        label="监护人手机号"
        htmlFor="guardianPhone"
        required
        hint="用于审核结果通知，不会用于营销"
        error={errors.guardianPhone}
      >
        <input
          id="guardianPhone"
          className={inputClass(!!errors.guardianPhone)}
          value={values.guardianPhone}
          onChange={(e) => onChange("guardianPhone", e.target.value)}
          inputMode="tel"
          placeholder="11 位中国大陆手机号"
        />
      </Field>

      <Field
        label="监护人身份证号"
        htmlFor="guardianIdCard"
        required
        hint="用于实名校验与防重复申请，服务端加密存储"
        error={errors.guardianIdCard}
        className="sm:col-span-2"
      >
        <input
          id="guardianIdCard"
          className={inputClass(!!errors.guardianIdCard)}
          value={values.guardianIdCard}
          onChange={(e) => onChange("guardianIdCard", e.target.value)}
          maxLength={18}
          placeholder="18 位居民身份证号"
        />
      </Field>

      <Field label="省 / 直辖市" htmlFor="province" required error={errors.province}>
        <input
          id="province"
          className={inputClass(!!errors.province)}
          value={values.province}
          onChange={(e) => onChange("province", e.target.value)}
          placeholder="如：贵州省"
        />
      </Field>

      <Field label="市 / 县" htmlFor="city" required error={errors.city}>
        <input
          id="city"
          className={inputClass(!!errors.city)}
          value={values.city}
          onChange={(e) => onChange("city", e.target.value)}
          placeholder="如：毕节市"
        />
      </Field>
    </div>
  );
}
