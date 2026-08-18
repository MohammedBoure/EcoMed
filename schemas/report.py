"""
schemas/report.py
-----------------
نماذج Pydantic لتقارير الامتثال الرقابي والبيئي.
"""

from typing import Dict, List, Any
from pydantic import BaseModel, Field


class EnvironmentalReportQuery(BaseModel):
    start_date: str = Field(..., example="2026-01-01")
    end_date: str = Field(..., example="2026-12-31")


class EnvironmentalReportResponse(BaseModel):
    report_period: Dict[str, str]
    incineration_summary: Dict[str, Any]
    waste_categories: List[Any]
    regulatory_standard: str
