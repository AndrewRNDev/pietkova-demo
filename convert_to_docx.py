import docx
import re
import os

def parse_markdown_to_docx(md_path, docx_path):
    doc = docx.Document()
    
    # Page setup
    sections = doc.sections
    for section in sections:
        section.top_margin = docx.shared.Inches(1)
        section.bottom_margin = docx.shared.Inches(1)
        section.left_margin = docx.shared.Inches(1)
        section.right_margin = docx.shared.Inches(1)

    # Style definitions
    style_normal = doc.styles['Normal']
    font = style_normal.font
    font.name = 'Arial'
    font.size = docx.shared.Pt(11)

    if not os.path.exists(md_path):
        print(f"Error: {md_path} not found.")
        return

    with open(md_path, 'r', encoding='utf-8') as f:
        lines = f.readlines()

    in_list = False

    for line in lines:
        raw_line = line.strip()
        
        # Skip empty lines but add a small spacing
        if not raw_line:
            continue
            
        # Divider line
        if raw_line == '---':
            p = doc.add_paragraph()
            p.paragraph_format.space_before = docx.shared.Pt(6)
            p.paragraph_format.space_after = docx.shared.Pt(6)
            run = p.add_run("____________________________________________________")
            run.font.color.rgb = docx.shared.RGBColor(180, 180, 180)
            continue

        # Headings
        if raw_line.startswith('# '):
            text = raw_line[2:]
            h = doc.add_heading(text, level=1)
            h.paragraph_format.space_before = docx.shared.Pt(12)
            h.paragraph_format.space_after = docx.shared.Pt(6)
            for run in h.runs:
                run.font.name = 'Arial'
                run.font.bold = True
                run.font.color.rgb = docx.shared.RGBColor(30, 41, 59)
            continue
            
        elif raw_line.startswith('## '):
            text = raw_line[3:]
            h = doc.add_heading(text, level=2)
            h.paragraph_format.space_before = docx.shared.Pt(12)
            h.paragraph_format.space_after = docx.shared.Pt(4)
            for run in h.runs:
                run.font.name = 'Arial'
                run.font.bold = True
                run.font.color.rgb = docx.shared.RGBColor(48, 105, 152)
            continue

        elif raw_line.startswith('### '):
            text = raw_line[4:]
            h = doc.add_heading(text, level=3)
            h.paragraph_format.space_before = docx.shared.Pt(8)
            h.paragraph_format.space_after = docx.shared.Pt(2)
            for run in h.runs:
                run.font.name = 'Arial'
                run.font.bold = True
                run.font.color.rgb = docx.shared.RGBColor(70, 70, 70)
            continue

        elif raw_line.startswith('#### '):
            text = raw_line[5:]
            h = doc.add_heading(text, level=4)
            h.paragraph_format.space_before = docx.shared.Pt(6)
            h.paragraph_format.space_after = docx.shared.Pt(2)
            for run in h.runs:
                run.font.name = 'Arial'
                run.font.bold = True
                run.font.italic = True
                run.font.color.rgb = docx.shared.RGBColor(90, 90, 90)
            continue

        # Bullet List Items
        is_bullet = False
        clean_text = raw_line
        if raw_line.startswith('* '):
            clean_text = raw_line[2:]
            is_bullet = True
        elif raw_line.startswith('- '):
            clean_text = raw_line[2:]
            is_bullet = True

        # Numbered List Items
        is_numbered = False
        num_match = re.match(r'^(\d+)\.\s(.*)$', raw_line)
        if num_match:
            clean_text = f"{num_match.group(1)}. {num_match.group(2)}"
            is_numbered = True

        # Add paragraph
        if is_bullet:
            p = doc.add_paragraph(style='List Bullet')
            p.paragraph_format.space_after = docx.shared.Pt(3)
        elif is_numbered:
            p = doc.add_paragraph()
            p.paragraph_format.left_indent = docx.shared.Inches(0.25)
            p.paragraph_format.space_after = docx.shared.Pt(3)
        else:
            p = doc.add_paragraph()
            p.paragraph_format.space_after = docx.shared.Pt(6)
            p.paragraph_format.line_spacing = 1.15

        # Process bold syntax `**text**` and code `code`
        parts = re.split(r'(\*\*.*?\*\*|`.*?`)', clean_text)
        for part in parts:
            if part.startswith('**') and part.endswith('**'):
                run_text = part[2:-2]
                run = p.add_run(run_text)
                run.font.bold = True
            elif part.startswith('`') and part.endswith('`'):
                run_text = part[1:-1]
                run = p.add_run(run_text)
                run.font.name = 'Courier New'
                run.font.color.rgb = docx.shared.RGBColor(199, 37, 78)
            else:
                p.add_run(part)

    doc.save(docx_path)
    print(f"Successfully converted to {docx_path}")

if __name__ == '__main__':
    parse_markdown_to_docx('technical_specification.md', 'technical_specification.docx')
