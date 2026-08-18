"""
database/base/backup_manager.py
-------------------------------
إدارة النسخ الاحتياطي وتصدير واسترجاع بيانات قاعدة البيانات بصيغ JSON و CSV ومضغوطة ZIP.
"""

import os
import csv
import json
import zipfile
import logging
from datetime import datetime
from typing import List, Tuple

from .config import TABLE_IMPORT_ORDER, CustomJSONEncoder, get_external_path

logger = logging.getLogger("ECOMED_DB")


class BackupManager:
    """
    مسؤول عن النسخ الاحتياطي واسترجاع البيانات وتفريغ الأرشيفات.
    """

    def __init__(self, connection_manager):
        self._cm = connection_manager

    def backup_database_json_zip(self, output_zip_path: str = "backup_ecomed.zip") -> Tuple[bool, str]:
        """تصدير كل جداول قاعدة البيانات كملفات JSON داخل ملف مضغوط ZIP."""
        try:
            full_zip_path = get_external_path(output_zip_path)
            os.makedirs(os.path.dirname(full_zip_path) or ".", exist_ok=True)

            with zipfile.ZipFile(full_zip_path, "w", zipfile.ZIP_DEFLATED) as zipf:
                with self._cm.get_db_connection() as conn:
                    cursor = conn.cursor(dictionary=True)
                    for table in TABLE_IMPORT_ORDER:
                        try:
                            cursor.execute(f"SELECT * FROM `{table}`")
                            rows = cursor.fetchall()
                            json_data = json.dumps(rows, cls=CustomJSONEncoder, ensure_ascii=False, indent=2)
                            zipf.writestr(f"{table}.json", json_data)
                        except Exception as table_err:
                            logger.warning(f"Skipping table {table} in backup: {table_err}")

            return True, f"تم حفظ النسخة الاحتياطية بنجاح في: {full_zip_path}"
        except Exception as e:
            logger.error(f"Backup failed: {e}")
            return False, f"فشل إنشاء النسخة الاحتياطية: {e}"

    def backup_database_csv(self, output_zip_path: str = "backup_csv.zip") -> Tuple[bool, str]:
        """تصدير كل جداول قاعدة البيانات كملفات CSV داخل ملف مضغوط ZIP."""
        try:
            full_zip_path = get_external_path(output_zip_path)
            os.makedirs(os.path.dirname(full_zip_path) or ".", exist_ok=True)

            with zipfile.ZipFile(full_zip_path, "w", zipfile.ZIP_DEFLATED) as zipf:
                with self._cm.get_db_connection() as conn:
                    cursor = conn.cursor()
                    for table in TABLE_IMPORT_ORDER:
                        try:
                            cursor.execute(f"SELECT * FROM `{table}`")
                            rows = cursor.fetchall()
                            col_names = [desc[0] for desc in cursor.description] if cursor.description else []

                            temp_csv_file = get_external_path(f"temp_{table}.csv")
                            with open(temp_csv_file, "w", newline="", encoding="utf-8-sig") as f:
                                writer = csv.writer(f)
                                writer.writerow(col_names)
                                for row in rows:
                                    writer.writerow(row)

                            zipf.write(temp_csv_file, arcname=f"{table}.csv")
                            if os.path.exists(temp_csv_file):
                                os.remove(temp_csv_file)
                        except Exception as table_err:
                            logger.warning(f"Could not export table {table} to CSV: {table_err}")

            return True, f"تم تصدير CSV بنجاح في: {full_zip_path}"
        except Exception as e:
            logger.error(f"CSV Backup failed: {e}")
            return False, f"فشل تصدير CSV: {e}"
