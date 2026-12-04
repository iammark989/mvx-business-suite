<?php

namespace App\Imports;

use App\Models\Supplier;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use Maatwebsite\Excel\Concerns\ToCollection;
use Maatwebsite\Excel\Concerns\WithHeadingRow;

class SupplierImport implements ToCollection, WithHeadingRow
{
    protected int $importedCount = 0;

    public function collection(Collection $collection): void
    {
        $rows = [];
        $errors = [];
        $seenCodes = [];
        $seenNames = [];

        foreach ($collection as $index => $row) {
            $data = [
                'code' => strtoupper(trim((string) ($row['code'] ?? ''))),
                'name' => trim((string) ($row['name'] ?? '')),
                'contact_person' => trim((string) ($row['contact_person'] ?? '')),
                'contact_number' => trim((string) ($row['contact_number'] ?? '')),
                'email' => trim((string) ($row['email'] ?? '')),
                'tin_number' => trim((string) ($row['tin_number'] ?? '')),
                'address' => trim((string) ($row['address'] ?? '')),
                'remarks' => trim((string) ($row['remarks'] ?? '')),
            ];

            if (collect($data)->every(fn ($value) => $value === '')) {
                continue;
            }

            $rowNumber = $index + 2;

            $validator = Validator::make($data, [
                'code' => ['required', 'string', 'max:7', 'alpha_dash:ascii'],
                'name' => ['required', 'string', 'max:100'],
                'contact_person' => ['nullable', 'string', 'max:100'],
                'contact_number' => ['nullable', 'string', 'max:30'],
                'email' => ['nullable', 'email', 'max:150'],
                'tin_number' => ['nullable', 'string', 'max:30'],
                'address' => ['nullable', 'string'],
                'remarks' => ['nullable', 'string'],
            ]);

            if ($validator->fails()) {
                foreach ($validator->errors()->all() as $message) {
                    $errors[] = "Row {$rowNumber}: {$message}";
                }

                continue;
            }

            if (isset($seenCodes[$data['code']])) {
                $errors[] = "Row {$rowNumber}: Duplicate supplier code '{$data['code']}' in the uploaded file.";
                continue;
            }

            if (isset($seenNames[$data['name']])) {
                $errors[] = "Row {$rowNumber}: Duplicate supplier name '{$data['name']}' in the uploaded file.";
                continue;
            }

            $seenCodes[$data['code']] = true;
            $seenNames[$data['name']] = true;

            if (Supplier::where('code', $data['code'])->exists()) {
                $errors[] = "Row {$rowNumber}: Supplier code '{$data['code']}' already exists.";
                continue;
            }

            if (Supplier::where('name', $data['name'])->exists()) {
                $errors[] = "Row {$rowNumber}: Supplier name '{$data['name']}' already exists.";
                continue;
            }

            $rows[] = $data;
        }

        if (! empty($errors)) {
            throw ValidationException::withMessages([
                'import' => implode("\n", $errors),
            ]);
        }

        DB::transaction(function () use ($rows) {
            foreach ($rows as $data) {
                Supplier::create([
                    'code' => $data['code'],
                    'name' => $data['name'],
                    'contact_person' => $data['contact_person'] ?: null,
                    'contact_number' => $data['contact_number'] ?: null,
                    'email' => $data['email'] ?: null,
                    'tin_number' => $data['tin_number'] ?: null,
                    'address' => $data['address'] ?: null,
                    'remarks' => $data['remarks'] ?: null,
                    'is_active' => true,
                ]);
            }

            $this->importedCount = count($rows);
        });
    }

    public function getImportedCount(): int
    {
        return $this->importedCount;
    }
}