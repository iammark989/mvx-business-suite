<?php

namespace App\Imports;

use App\Models\Category;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use Maatwebsite\Excel\Concerns\ToCollection;
use Maatwebsite\Excel\Concerns\WithHeadingRow;

class CategoryImport implements ToCollection, WithHeadingRow
{
    protected int $importedCount = 0;

    public function collection(Collection $collection): void
    {
        $rowsToImport = [];
        $errors = [];
        $fileCodes = [];
        $mainCategoryCodes = [];

        foreach ($collection as $index => $row) {
            $data = $row->toArray();

            $code = strtoupper(trim((string) ($data['code'] ?? '')));
            $name = trim((string) ($data['name'] ?? ''));
            $description = trim((string) ($data['description'] ?? ''));
            $parentCode = strtoupper(
                trim((string) ($data['parent_code'] ?? ''))
            );

            // Skip completely blank rows.
            if (
                $code === '' &&
                $name === '' &&
                $description === '' &&
                $parentCode === ''
            ) {
                continue;
            }

            $rowNumber = $index + 2;

            $validated = Validator::make([
                'code' => $code,
                'name' => $name,
                'description' => $description !== '' ? $description : null,
                'parent_code' => $parentCode !== '' ? $parentCode : null,
            ], [
                'code' => ['required', 'string', 'max:20', 'alpha_dash:ascii'],
                'name' => ['required', 'string', 'max:100'],
                'description' => ['nullable', 'string', 'max:255'],
                'parent_code' => ['nullable', 'string', 'max:20', 'alpha_dash:ascii'],
            ]);

            if ($validated->fails()) {
                foreach ($validated->errors()->all() as $message) {
                    $errors[] = "Row {$rowNumber}: {$message}";
                }

                continue;
            }

            if (isset($fileCodes[$code])) {
                $errors[] = "Row {$rowNumber}: Category code '{$code}' is duplicated in the uploaded file.";
                continue;
            }

            $fileCodes[$code] = $rowNumber;

            if (Category::where('code', $code)->exists()) {
                $errors[] = "Row {$rowNumber}: Category code '{$code}' already exists.";
                continue;
            }

            $categoryData = [
                'code' => $code,
                'name' => $name,
                'description' => $description !== '' ? $description : null,
                'parent_code' => $parentCode !== '' ? $parentCode : null,
                'row_number' => $rowNumber,
            ];

            $rowsToImport[] = $categoryData;

            if ($parentCode === '') {
                $mainCategoryCodes[$code] = true;
            }
        }

        // Validate parent references after collecting all rows.
        // This allows subcategories to appear before their parent row.
        foreach ($rowsToImport as $categoryData) {
            $parentCode = $categoryData['parent_code'];

            if ($parentCode === null) {
                continue;
            }

            $rowNumber = $categoryData['row_number'];

            $parentExistsInFile = isset($mainCategoryCodes[$parentCode]);

            $parentExistsInDatabase = Category::where('code', $parentCode)
                ->whereNull('parent_id')
                ->where('is_active', true)
                ->exists();

            if (! $parentExistsInFile && ! $parentExistsInDatabase) {
                $errors[] = "Row {$rowNumber}: Parent category '{$parentCode}' was not found as an active main category.";
            }
        }

        if (! empty($errors)) {
            throw ValidationException::withMessages([
                'import' => implode("\n", $errors),
            ]);
        }

        DB::transaction(function () use ($rowsToImport) {
            $createdCategoryIds = [];

            // Create main categories first.
            foreach ($rowsToImport as $categoryData) {
                if ($categoryData['parent_code'] !== null) {
                    continue;
                }

                $category = Category::create([
                    'parent_id' => null,
                    'code' => $categoryData['code'],
                    'name' => $categoryData['name'],
                    'description' => $categoryData['description'],
                    'is_active' => true,
                ]);

                $createdCategoryIds[$categoryData['code']] = $category->id;
            }

            // Create subcategories after their main categories.
            foreach ($rowsToImport as $categoryData) {
                $parentCode = $categoryData['parent_code'];

                if ($parentCode === null) {
                    continue;
                }

                $parentId = $createdCategoryIds[$parentCode]
                    ?? Category::where('code', $parentCode)
                        ->whereNull('parent_id')
                        ->where('is_active', true)
                        ->value('id');

                Category::create([
                    'parent_id' => $parentId,
                    'code' => $categoryData['code'],
                    'name' => $categoryData['name'],
                    'description' => $categoryData['description'],
                    'is_active' => true,
                ]);
            }

            $this->importedCount = count($rowsToImport);
        });
    }

    public function getImportedCount(): int
    {
        return $this->importedCount;
    }
}