import pandas as pd
import openpyxl

print("=" * 80)
print("ANALYZING MASTER_DETAILS.XLSX")
print("=" * 80)
try:
    wb = openpyxl.load_workbook('Master_Details.xlsx')
    print(f"\nSheets: {wb.sheetnames}\n")
    
    for sheet_name in wb.sheetnames:
        sheet = wb[sheet_name]
        print(f"\n{'='*60}")
        print(f"Sheet: {sheet_name}")
        print(f"{'='*60}")
        print(f"Dimensions: {sheet.max_row} rows x {sheet.max_column} columns")
        
        # Print first 5 rows
        print("\nFirst 5 rows:")
        for row_idx, row in enumerate(sheet.iter_rows(values_only=True), 1):
            if row_idx <= 5:
                print(f"Row {row_idx}: {row}")
        print()
except Exception as e:
    print(f"Error reading Master_Details.xlsx: {e}")

print("\n" + "=" * 80)
print("ANALYZING USERLOGIN-SECTION WISE SUPERVISOR LIST.XLSX")
print("=" * 80)
try:
    wb2 = openpyxl.load_workbook('UserLogin-Section wise supervisor list.xlsx')
    print(f"\nSheets: {wb2.sheetnames}\n")
    
    for sheet_name in wb2.sheetnames:
        sheet = wb2[sheet_name]
        print(f"\n{'='*60}")
        print(f"Sheet: {sheet_name}")
        print(f"{'='*60}")
        print(f"Dimensions: {sheet.max_row} rows x {sheet.max_column} columns")
        
        # Print first 5 rows
        print("\nFirst 5 rows:")
        for row_idx, row in enumerate(sheet.iter_rows(values_only=True), 1):
            if row_idx <= 5:
                print(f"Row {row_idx}: {row}")
        print()
except Exception as e:
    print(f"Error reading UserLogin: {e}")

print("\n" + "=" * 80)
print("ANALYZING EMPLOYEEMASTER.XLSX")
print("=" * 80)
try:
    wb3 = openpyxl.load_workbook('Incentive Schemes/EmployeeMaster.xlsx')
    print(f"\nSheets: {wb3.sheetnames}\n")
    
    for sheet_name in wb3.sheetnames:
        sheet = wb3[sheet_name]
        print(f"\n{'='*60}")
        print(f"Sheet: {sheet_name}")
        print(f"{'='*60}")
        print(f"Dimensions: {sheet.max_row} rows x {sheet.max_column} columns")
        
        # Print first 5 rows
        print("\nFirst 5 rows:")
        for row_idx, row in enumerate(sheet.iter_rows(values_only=True), 1):
            if row_idx <= 5:
                print(f"Row {row_idx}: {row}")
        print()
except Exception as e:
    print(f"Error reading EmployeeMaster: {e}")

print("\n" + "=" * 80)
print("ANALYZING INCENTIVE_SCHEME-1.XLSX")
print("=" * 80)
try:
    wb4 = openpyxl.load_workbook('Incentive Schemes/Incentive_Scheme-1.xlsx')
    print(f"\nSheets: {wb4.sheetnames}\n")
    
    for sheet_name in wb4.sheetnames[:3]:  # Just first 3 sheets
        sheet = wb4[sheet_name]
        print(f"\n{'='*60}")
        print(f"Sheet: {sheet_name}")
        print(f"{'='*60}")
        print(f"Dimensions: {sheet.max_row} rows x {sheet.max_column} columns")
        
        # Print first 5 rows
        print("\nFirst 5 rows:")
        for row_idx, row in enumerate(sheet.iter_rows(values_only=True), 1):
            if row_idx <= 5:
                print(f"Row {row_idx}: {row}")
        print()
except Exception as e:
    print(f"Error reading Incentive_Scheme-1: {e}")
