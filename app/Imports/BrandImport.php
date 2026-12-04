<?php

namespace App\Imports;

use App\Models\Brand;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use Maatwebsite\Excel\Concerns\ToCollection;
use Maatwebsite\Excel\Concerns\WithHeadingRow;

class BrandImport implements ToCollection, WithHeadingRow
{
    protected int $importedCount = 0;

    public function collection(Collection $collection): void
    {
        $rows = [];
        $errors = [];
        $seenCodes = [];

        foreach ($collection as $index => $row) {
            $data = [
                'code' => strtoupper(trim((string) ($row['code'] ?? ''))),
                'name' => trim((string) ($row['name'] ?? '')),
                'description' => trim((string) ($row['description'] ?? '')),
            ];

            if (
                $data['code'] === '' &&
                $data['name'] === '' &&
                $data['description'] === ''
            ) {
                continue;
            }

            $rowNumber = $index + 2;

            $validator = Validator::make($data, [
                'code' => ['required', 'string', 'max:20', 'alpha_dash:ascii'],
                'name' => ['required', 'string', 'max:100'],
                'description' => ['nullable', 'string', 'max:255'],
            ]);

            if ($validator->fails()) {
                foreach ($validator->errors()->all() as $message) {
                    $errors[] = "Row {$rowNumber}: {$message}";
                }

                continue;
            }

            if (isset($seenCodes[$data['code']])) {
                $errors[] = "Row {$rowNumber}: Duplicate brand code '{$data['code']}' in the uploaded file.";
                continue;
            }

            $seenCodes[$data['code']] = true;

            if (Brand::where('code', $data['code'])->exists()) {
                $errors[] = "Row {$rowNumber}: Brand code '{$data['code']}' already exists.";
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
                Brand::create([
                    'code' => $data['code'],
                    'name' => $data['name'],
                    'description' => $data['description'] ?: null,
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