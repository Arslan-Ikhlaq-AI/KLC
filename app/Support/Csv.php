<?php

namespace App\Support;

use Symfony\Component\HttpFoundation\StreamedResponse;

class Csv
{
    /**
     * A spreadsheet file, sent as it is written.
     *
     * @param  list<string>  $headings
     * @param  iterable<list<mixed>>  $rows
     */
    public static function download(string $name, array $headings, iterable $rows): StreamedResponse
    {
        return response()->streamDownload(function () use ($headings, $rows) {
            $out = fopen('php://output', 'w');

            if ($out === false) {
                return;
            }

            // The mark that has Excel read Arabic correctly.
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, $headings, escape: '');

            foreach ($rows as $row) {
                fputcsv($out, array_map(self::cell(...), $row), escape: '');
            }

            fclose($out);
        }, $name, ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    /**
     * Visitors typed these values. One that a spreadsheet would run as a
     * formula is marked as text. Phone numbers keep their plus sign.
     */
    private static function cell(mixed $value): string
    {
        $text = (string) $value;

        if (preg_match('/^\+[0-9()\-\s]+$/', $text) === 1) {
            return $text;
        }

        return preg_match('/^[=+\-@\t\r]/', $text) === 1 ? "'".$text : $text;
    }
}
