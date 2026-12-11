from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from copy import deepcopy
from lxml import etree as E
import hashlib, json, math, re
from PIL import Image
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor, white, black
import pypdfium2 as pdfium

ROOT = Path(__file__).resolve().parent
SOURCE = Path('/Users/abhigyankumar/Desktop/technical-paper/report-required-changes1.docx')
FINAL = ROOT.parent / 'NIE_Research_Publication_Management_System_Corrected_Report.docx'
assert hashlib.sha256(SOURCE.read_bytes()).hexdigest() == '07142de4ac927d361a6effec3bf05d9bb9dd2b6aecc6dfd0def7a5cb8b3ad28a'
NS = {'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main',
      'r':'http://schemas.openxmlformats.org/officeDocument/2006/relationships',
      'wp':'http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing',
      'a':'http://schemas.openxmlformats.org/drawingml/2006/main',
      'pic':'http://schemas.openxmlformats.org/drawingml/2006/picture'}
def q(s):
    prefix, local = s.split(':'); return '{'+NS[prefix]+'}'+local
def node(tag, **attrs):
    e=E.Element(q(tag))
    for k,v in attrs.items(): e.set(q('w:'+k), str(v))
    return e
def text(el): return ''.join(el.xpath('.//w:t/text()',namespaces=NS))
def prop(p,tag,**attrs):
    pp=p.find('w:pPr',NS)
    if pp is None: pp=node('w:pPr');p.insert(0,pp)
    item=pp.find('w:'+tag,NS)
    if item is None: item=node('w:'+tag);pp.append(item)
    for k,v in attrs.items(): item.set(q('w:'+k),str(v))
    return item
def replace(el, value):
    ts=el.xpath('.//w:t',namespaces=NS)
    if ts:
        ts[0].text=value;ts[0].set('{http://www.w3.org/XML/1998/namespace}space','preserve')
        for t in ts[1:]:t.text=''
    else:
        r=node('w:r'); t=node('w:t'); t.text=value;r.append(t);el.append(r)
def xml(el): return E.tostring(el,xml_declaration=True,encoding='UTF-8',standalone=True)

# Reproducible engineering figures, derived from the supplied source tree.
def make_diagram(number, draw, height=400):
    pdf=ROOT/f'figure-{number}.pdf'; png=ROOT/f'figure-{number}.png'
    c=canvas.Canvas(str(pdf),pagesize=(640,height))
    c.setFillColor(white);c.rect(0,0,640,height,fill=1,stroke=0)
    def box(x,y,w,h,lines,fill='#F2F5F8',size=15):
        c.setFillColor(HexColor(fill));c.setStrokeColor(HexColor('#526478'));c.setLineWidth(1.2)
        c.roundRect(x,y,w,h,6,fill=1,stroke=1)
        c.setFillColor(black);c.setFont('Helvetica',size)
        if isinstance(lines,str):lines=lines.split('\n')
        for j,line in enumerate(lines):c.drawCentredString(x+w/2,y+h/2+(len(lines)-1)*size*.6-j*size*1.2-4,line)
    def arrow(x1,y1,x2,y2,label=None):
        c.setStrokeColor(HexColor('#334B60'));c.setFillColor(HexColor('#334B60'));c.setLineWidth(1.3)
        c.line(x1,y1,x2,y2);a=math.atan2(y2-y1,x2-x1);s=7
        path=c.beginPath();path.moveTo(x2,y2)
        path.lineTo(x2-s*math.cos(a-.45),y2-s*math.sin(a-.45))
        path.lineTo(x2-s*math.cos(a+.45),y2-s*math.sin(a+.45));path.close();c.drawPath(path,fill=1,stroke=0)
        if label:
            c.setFont('Helvetica',12);c.setFillColor(black)
            if x1==x2:c.drawRightString(x1-9,(y1+y2)/2-4,label)
            else:c.drawCentredString((x1+x2)/2,(y1+y2)/2+7,label)
    draw(c,box,arrow)
    c.showPage();c.save()
    pdfdoc=pdfium.PdfDocument(str(pdf));im=pdfdoc[0].render(scale=2.5).to_pil();im.save(png)
    return png

def arch(c,b,a):
    b(40,315,240,60,'Faculty USER\nBrowser interface');b(360,315,240,60,'Administrator\nBrowser interface')
    b(90,180,460,85,'Next.js App Router and TypeScript\nAuth.js, role/ownership checks and Zod\nServer actions, services and route handlers',size=16)
    a(160,315,220,265);a(480,315,420,265)
    b(45,40,330,85,'PostgreSQL through Prisma\nPublications, authors, approvals\nNotifications, audit and import history')
    b(425,40,180,85,'Local file storage\nSupporting files\nProtected downloads',size=14)
    a(230,180,210,125);a(455,180,515,125)

def data(c,b,a):
    b(15,330,175,70,'Campus\nOne campus\nMany departments',size=12)
    b(15,210,175,70,'Department\nFaculty and publications',size=13)
    b(235,210,180,85,'Publication\nMetadata, status, dates\nDOI, owner, department',size=13)
    b(235,330,180,70,'User\nIdentity, role and ownership',size=13)
    b(465,335,160,65,'PublicationAuthor\nOrdered author records',size=13)
    b(465,225,160,65,'Approval\nReviewer and decision',size=13)
    b(465,110,160,65,'PublicationDocument\nFile metadata',size=13)
    b(235,65,180,65,'Notification\nRecipient and publication',size=13)
    a(102,330,102,280,'1 : many');a(190,245,235,245)
    a(325,330,325,295,'1 : many');a(415,275,465,365)
    a(415,255,465,255);a(415,230,465,145);a(325,210,325,130,'1 : many')
    c.setFont('Helvetica',12);c.drawCentredString(320,30,'Simplified schema; authors may link to users, and approvals identify an admin.')

def sequence(c,b,a):
    xs=[65,235,410,575]
    for x,s in zip(xs,['Faculty USER','Next.js server','PostgreSQL','ADMIN']):
        b(x-58,360,116,34,s,size=12);c.setDash(4,4);c.setStrokeColor(HexColor('#8C99A5'));c.line(x,35,x,357);c.setDash()
    def msg(x1,x2,y,s):
        a(x1,y,x2,y);c.setFont('Helvetica',12);c.setFillColor(black);c.drawCentredString((x1+x2)/2,y+10,s)
    msg(65,235,320,'Create or edit own draft')
    msg(235,410,275,'Validate and store record')
    msg(65,235,230,'Submit publication')
    msg(235,410,188,'Set SUBMITTED; log and notify')
    msg(575,235,145,'Review and choose decision')
    msg(235,410,102,'Transaction: status, history, audit, notice')
    msg(235,65,55,'Show updated status and notification')

def usecases(c,b,a):
    b(15,170,105,65,'USER',size=18);b(520,170,105,65,'ADMIN',size=18)
    b(165,300,310,60,'Sign in and use role-specific dashboard',size=13)
    b(165,195,145,75,'Create/edit draft\nSubmit publication\nManage own files',size=12)
    b(330,195,145,75,'Review submissions\nApprove/reject\nRequest changes',size=12)
    b(165,75,145,75,'View own records\nTrack decisions\nRead notifications',size=12)
    b(330,75,145,75,'Analytics and reports\nImport and quality\nUsers/departments',size=12)
    a(120,215,165,330);a(520,215,475,330)
    a(120,200,165,230);a(120,185,165,110)
    a(520,200,475,230);a(520,185,475,110)

diagrams={220:make_diagram('4-1',arch),226:make_diagram('4-2',data,440),229:make_diagram('4-3',sequence),232:make_diagram('4-4',usecases)}

with ZipFile(SOURCE) as z: parts={n:z.read(n) for n in z.namelist()};infos=z.infolist()
doc=E.fromstring(parts['word/document.xml']);body=doc.find('w:body',NS);original=list(body)
rels=E.fromstring(parts['word/_rels/document.xml.rels']);ct=E.fromstring(parts['[Content_Types].xml'])
replacements={
147:'Institutions need to record publication metadata, link research output to faculty and departments, verify supporting documents and prepare periodic reports. Separate spreadsheets make this information harder to keep consistent and review. A shared application can connect data entry, review decisions and reporting.',
148:'The NIE Research Publication Management System brings these activities into one web application. Faculty and administrators use separate interfaces, while server-side role and ownership checks control access to the stored records. [10]',
150:'To centralize creation, updating and tracking of publication records.',
151:'To enforce USER and ADMIN permissions on the server.',
152:'To support drafts, submission, review, approval, rejection and revision requests.',
153:'To store related publication information in PostgreSQL.',
154:'To derive publication, department, indexing and status analytics from stored data.',
155:'To validate and normalize legacy spreadsheet records before import.',
156:'To preserve review history, notifications and administrative audit records.',
158:'As records and contributors increase, separate workbook copies can create conflicting versions and inconsistent fields. Manual filtering and status updates also make institutional reporting harder to reproduce. A centralized application standardizes the stored values, applies access rules and computes analytics from the same records used by the review workflow.',
111:'The NIE Research Publication Management System is a centralized web application for managing publication records and administrative review. The implementation provides two primary roles: USER and ADMIN. Faculty users can create drafts, submit records, upload supporting documents and track review decisions. Administrators can review submissions, approve or reject them, request corrections, manage users and departments, and inspect publication analytics.',
112:'The application uses Next.js App Router, React and TypeScript, with PostgreSQL accessed through Prisma ORM. Auth.js provides credentials-based authentication, Tailwind CSS supports the interface, Zod validates inputs, and Recharts displays analytics. The relational schema represents campuses, departments, users, publications, ordered authors, approvals, documents, notifications, audit logs and import batches. An Excel import workflow parses legacy records, normalizes controlled values and presents validation findings before import.',
113:'The project combines publication tracking, administrative review, data quality checks and report export in one application. This report documents the available source code and supplied interface screenshots. The repository includes test scripts, but their presence alone does not establish successful execution. Performance gains, institutional deployment and measured improvements in data quality are not claimed without an evaluated dataset and recorded test results.',
160:'The supplied Excel tracker contains titles, authors, departments, campuses, status, dates, indexing and funding fields. The project replaces this workbook-centric process with structured records and controlled operations. The design addresses these limitations: [10]',
168:'The implementation uses Next.js and TypeScript, PostgreSQL and Prisma. Faculty users create drafts and submit records; administrators review them and record decisions. The analytics service calculates dashboard values from the matching database records. [1]–[3], [10]',
176:'This chapter reviews the information-management, workflow, database and security principles used in the project. It is a technical background survey based on the cited documentation and the supplied implementation. It does not report a systematic comparison of research publications or a measured evaluation of competing products.',
178:'Research publication management requires consistent metadata for titles, authors, affiliations, dates, identifiers, indexing and supporting documents. In this project, these records are represented by related database models rather than separate departmental files. Centralizing the records allows administrative review and reporting to operate on the same stored data. [10]',
180:'The project represents the publication lifecycle with DRAFT, SUBMITTED, UNDER_REVIEW, REVISION_REQUIRED, APPROVED, PUBLISHED, REJECTED and ARCHIVED states. Faculty editing is restricted to DRAFT and REVISION_REQUIRED. Administrative review functions record decisions separately from the current publication status. A complete transition policy remains an important validation requirement because a status enumeration alone cannot prevent an invalid transition. [10]',
182:'Relational models connect records through identifiers and foreign keys. Prisma supports one-to-one, one-to-many and many-to-many relationships. In the project schema, PublicationAuthor stores each author name, order and optional User link; there is no separate Author model. Approval, PublicationDocument and Notification are related to Publication, while Campus and Department represent the institutional structure. [2], [3], [10]',
184:'Authentication establishes identity, and authorization controls permitted actions. The application uses Auth.js sessions, route middleware and server-side role and ownership helpers. Document downloads also check the requesting user against the publication owner or ADMIN role. These mechanisms require direct endpoint and session tests; OWASP ASVS provides a security-verification framework and the OWASP Top 10 identifies common web application risks. [4], [8], [9], [10]',
186:'The analytics service calculates status counts, quartile totals, Web of Science counts and citation indicators from database records. Recharts components present the returned values. Department scorecards compare published records with faculty-based targets. Correct interpretation depends on consistent filters, date rules and clear denominators; a chart alone cannot establish publication quality or institutional performance. [7], [10]',
188:'The project brings structured data entry, review history, supporting files, analytics and import processing into one application. This integration addresses the operational limitations of managing records through spreadsheets. The available implementation and screenshots establish the design and interface coverage; quantitative benefits require a controlled comparison and recorded execution evidence. [10]',
206:'FR10: Admins must export filtered reports; files must be restricted to their owners or admins.',
208:'Security: validate inputs, sessions, roles, ownership and document access on the server.',
211:'Maintainability: reusable components, services, validators and a documented schema.',
222:'The browser interacts with Next.js pages, server actions and route handlers. Authentication and authorization helpers protect server operations, and Zod schemas validate the main publication input. Prisma connects these operations to PostgreSQL. The approve, reject and request-changes actions use transactions to write the publication state, approval history, audit entry and recipient notification together. [10]',
223:'The implemented schema contains Campus, Department, User, Journal, ResearchArea, Publication, PublicationAuthor, Approval, PublicationDocument, Notification, AuditLog and ImportBatch models, together with authentication-related models. Publication has a unique optional DOI and indexes for department, status, publication type, owner, quartile and Web of Science. The simplified relationships in Figure 4.2 are derived from prisma/schema.prisma. [10]',
228:'A faculty user creates a DRAFT or submits a new record directly as SUBMITTED. An existing draft or REVISION_REQUIRED record can also be submitted. Administrators can approve, reject or request changes; revision requests require a comment. Approval history preserves the reviewer, action, comment and timestamp. Additional administrative controls support status changes, archiving and restoring archived records to SUBMITTED. Figure 4.3 shows the main submission and review sequence. [10]',
245:'The project contains application pages, components, server actions, services, validators and a Prisma schema. The following sections describe their source-level responsibilities. Chapter 6 distinguishes test coverage from execution, and Chapter 7 presents the supplied screenshots. [10]',
248:'An Auth.js Credentials provider validates login input, compares bcrypt password hashes and rejects accounts that are not ACTIVE. JWT callbacks place identity, role and department details into the session. Shared requireAuth, requireUser, requireAdmin and ownership helpers control server operations. [10]',
249:'Middleware protects /user/* and /admin/* and redirects users to their role dashboard. Server actions also call authorization helpers. The source includes test bypass flags and fallback secret configuration; deployment must disable the bypasses and supply a managed secret. Security assessment remains separate from this source review. [10]',
251:'The publication form groups basic information, authors, venue details, indexing, dates, links, funding, collaboration and documents. createPublicationAction selects DRAFT or SUBMITTED from the requested action, while updatePublicationAction checks ownership and editable status. The source creates ordered PublicationAuthor rows from the submitting user and additional comma-separated names. [10]',
252:'Publication authors are stored as related rows with authorName, authorOrder, optional userId and role flags. Publication type, workflow status, quartile and student involvement use enumerations. Document handling uses a local storage provider and stores file metadata separately. Upload validation includes a 10 MiB size limit, filename sanitization and file-signature detection; downloads require ownership or ADMIN access. [10]',
254:'The approval interface lists pending records and exposes approve, reject and request-changes controls. The corresponding server actions require ADMIN access. Rejection and revision requests require non-empty comments. Each of these three actions uses a Prisma transaction to update the record, insert an Approval and AuditLog entry, and create an in-app notification for the owner. A broader transition-policy test is still required for direct action calls. [10]',
256:'getAnalyticsData in analytics.service.ts reads matching publications and related records. It computes total, published, approved, submitted, under-review, revision-required and rejected counts, as well as Q1, Q2, Q1+Q2, Web of Science and citation indicators. Average citations are calculated over all matching records, with absent citation values contributing zero. [10]',
257:'The year filter uses publicationDate with a createdAt fallback; explicit date ranges use createdAt. Department achievement compares published records with faculty-based targets, defaulting to 3.0 per faculty. ADMIN report exports support Excel and CSV. Combined-filter regression is needed because the analytics year clause can overwrite an earlier faculty OR clause. [10]',
259:'parseAndValidateExcel maps headers, parses dates, normalizes categorical aliases and identifies warnings, errors and potential duplicates. After confirmation, executeBatchImport writes valid rows in a transaction and applies the selected duplicate policy. The unique database DOI constraint still applies. [10]',
260:'ImportBatch stores the importer, filename, totals and outcomes. The data-quality service checks missing identifiers and dates, quartile, indexing, department assignment, duplicates, date order and record completeness. These checks identify metadata issues; they do not verify bibliographic facts. [10]',
263:'The repository includes a master test runner and separate suites for authentication, publication lifecycle, authorization, analytics, Excel import, file uploads and UI-related logic. These scripts were inspected for this report but were not executed against a test database. Some checks simulate behavior or inspect constants, so they do not substitute for browser-based acceptance tests. The cases below state expected outcomes and retain an unverified execution status. [10]',
296:'The figures in this chapter are application screenshots already present in the supplied report. They illustrate the available interfaces and are retained without changing their displayed data. Counts may differ between captures because filters or database states may differ. Capture timestamps and a common dataset were not independently verified; these images are not a benchmark or a fresh test run.',
298:'The login screen accepts institutional email and password and provides role-specific sign-in options for demonstration. The implementation authenticates active accounts and redirects them according to the USER or ADMIN session role. Figure 7.1 shows the supplied login capture. [10]',
301:'The faculty dashboard presents personal publication totals, recent records and notifications. The new-publication form collects metadata and provides draft/submission operations. The publication list groups records by workflow status, and the notification centre displays review updates. Figures 7.2–7.5 show these interfaces. [10]',
309:'The institutional dashboard summarizes administrative activity, while the approval queue provides filters and review controls. The queue exposes approve, request-changes and reject actions for listed submissions. The captured dashboard and queue show different totals and should be read as separate snapshots. Figures 7.6 and 7.7 illustrate the interfaces. [10]',
313:'The analytics screen combines global filters, KPI cards, department scorecards, charts and a faculty breakdown. Figures 7.8–7.10 show the supplied overview and chart captures. The values are screenshot observations; they have not been independently reconciled with a database snapshot. The source-level date and counting rules are described in Section 5.1.4. [10]',
320:'The import screen shows workbook-upload controls and import history. The reporting screen provides preset and custom reports, and the data-quality screen lists metadata issues and correction controls. Figures 7.11–7.13 illustrate these functions. The visible issue counts and quality score describe the captured data state and do not establish a measured improvement. [10]',
332:'The NIE Research Publication Management System provides a source implementation for centralized publication entry, faculty ownership, administrative review, supporting documents, notifications, analytics, report export and legacy spreadsheet import. Next.js and TypeScript organize the application, PostgreSQL stores the records, and Prisma defines and queries the relationships. The supplied screenshots illustrate the corresponding interfaces. [10]',
333:'The implementation establishes the main application modules, while release readiness still requires recorded test execution, reconciliation of imported data and a deployment review. Priority checks include authentication configuration, test bypass controls, direct-call workflow transitions and combined analytics filters. The reviewed UI test suite contains simulated logic rather than a complete browser run. No measured time saving, test-pass rate or institutional deployment is claimed in this report. [10]',
339:'Extend existing duplicate checks with stronger author/year matching and configurable review rules.',
341:'Extend the existing data-quality dashboard with bulk correction and documented before/after validation.',
343:'Add browser-based regression tests, load measurements, monitoring and a verified database backup/restore process.',
358:'The references include technology documentation and the supplied project source used to describe the implementation. The literature survey in Chapter 2 is technical background; no unverified research-paper citations or experimental results are included.',
}
for idx,value in replacements.items():replace(original[idx],value)

def paragraph(value,style='ReportNormal',template=147):
    p=deepcopy(original[template])
    for child in list(p):
        if child.tag != q('w:pPr'):p.remove(child)
    pp=p.find('w:pPr',NS)
    if pp is not None:
        for tag in ['numPr','sectPr','pageBreakBefore','keepNext','ind']:
            for x in list(pp.findall('w:'+tag,NS)):pp.remove(x)
    prop(p,'pStyle',val=style)
    sample=original[template].find('w:r/w:rPr',NS)
    run=node('w:r')
    if sample is not None:run.append(deepcopy(sample))
    t=node('w:t');t.text=value;run.append(t);p.append(run)
    return p

def caption(value):
    p=paragraph(value)
    prop(p,'jc',val='center');prop(p,'spacing',before=40,after=120,line=240,lineRule='auto')
    prop(p,'keepLines');prop(p,'keepNext',val=0)
    for r in p.findall('w:r',NS):
        rp=r.find('w:rPr',NS)
        if rp is None:rp=node('w:rPr');r.insert(0,rp)
        for tag in ['sz','szCs']:
            old=rp.find('w:'+tag,NS)
            if old is not None:rp.remove(old)
            rp.append(node('w:'+tag,val=20))
    return p

maxid=max(int(x) for x in doc.xpath('.//wp:docPr/@id',namespaces=NS))
nextid=maxid+1
new_media={}
reltype='http://schemas.openxmlformats.org/officeDocument/2006/relationships/image'
def add_picture(path):
    global nextid
    rid='rIdReportFigure'+str(nextid)
    target='media/report-'+path.name
    rr=E.SubElement(rels,'{http://schemas.openxmlformats.org/package/2006/relationships}Relationship')
    rr.set('Id',rid);rr.set('Type',reltype);rr.set('Target',target)
    new_media['word/'+target]=path.read_bytes()
    p=deepcopy(original[299]);blip=p.find('.//a:blip',NS);blip.set(q('r:embed'),rid)
    dp=p.find('.//wp:docPr',NS);dp.set('id',str(nextid));dp.set('name','Report diagram '+path.stem);dp.set('descr','Source-derived system design diagram')
    nextid+=1
    w,h=Image.open(path).size;size_picture(p,w,h,width=6.5)
    return p

def size_picture(p,w,h,width=6.5):
    cx=round(width*914400);cy=round(cx*h/w)
    for ex in p.xpath('.//wp:extent|.//a:xfrm/a:ext',namespaces=NS):ex.set('cx',str(cx));ex.set('cy',str(cy))
    prop(p,'jc',val='center');prop(p,'spacing',before=40,after=0,line=240,lineRule='auto');prop(p,'keepNext');prop(p,'keepLines')

figure_captions={220:'Figure 4.1: High-Level Architecture of the Publication Management System',
226:'Figure 4.2: Core Data Relationships',229:'Figure 4.3: Publication Submission and Approval Sequence',232:'Figure 4.4: USER and ADMIN Use Cases'}
shot_captions={299:'Figure 7.1: Login Screen',302:'Figure 7.2: Faculty Dashboard',303:'Figure 7.3: New Publication Form',
305:'Figure 7.4: Faculty Publication List',307:'Figure 7.5: Notification Centre',310:'Figure 7.6: Institutional Admin Dashboard',
311:'Figure 7.7: Administrative Approval Queue',314:'Figure 7.8: Analytics Filters and KPI Cards',316:'Figure 7.9: Publication and Department Charts',
318:'Figure 7.10: Publication Types, Research Areas and Faculty Breakdown',321:'Figure 7.11: Excel Import and Batch History',
323:'Figure 7.12: Institutional Reports and Export',325:'Figure 7.13: Data Quality Dashboard'}
table_captions={191:'Table 3.1: Software Requirements',194:'Table 3.2: Hardware Requirements',218:'Table 4.1: Application Layers',
224:'Table 4.2: Core Database Entities',272:'Table 6.1: System Test Cases'}

# Correct misleading technology and schema labels without rebuilding tables.
def cell_set(table,row,col,value):replace(table.findall('w:tr',NS)[row].findall('w:tc',NS)[col],value)
cell_set(original[191],0,1,'Technology / Purpose')
cell_set(original[191],2,1,'Tailwind CSS, custom React components and Lucide icons')
cell_set(original[191],5,1,'Auth.js Credentials provider, bcrypt password verification and JWT sessions')
cell_set(original[191],9,0,'Deployment requirements')
cell_set(original[191],9,1,'Node.js hosting, PostgreSQL, managed secrets and persistent storage; deployment not verified')
cell_set(original[191],10,1,'Local storage provider; production object storage remains an extension')
cell_set(original[218],4,0,'Database')
cell_set(original[218],4,1,'Users, departments, publications, authors, approvals, documents, notifications and audit logs')
cell_set(original[218],5,0,'Document storage')
cell_set(original[218],5,1,'Local file provider, database file metadata and ownership/admin download checks')
cell_set(original[224],4,0,'PublicationAuthor')
cell_set(original[224],4,1,'Ordered author names and optional links to internal users')
for row in original[272].findall('w:tr',NS)[1:]:replace(row.findall('w:tc',NS)[-1],'Not executed')

chapters=[145,175,189,215,244,261,295,328,356]
for idx in chapters:
    prop(original[idx],'pageBreakBefore');prop(original[idx],'spacing',before=0,after=140)
    prop(original[idx],'outlineLvl',val=0)
replace(original[328],'CHAPTER 8: CONCLUSION AND FUTURE ENHANCEMENTS')

# Heading levels support navigation without changing the source style definitions.
for p in original[145:368]:
    if p.tag != q('w:p'):continue
    styles=p.xpath('./w:pPr/w:pStyle/@w:val',namespaces=NS)
    if styles and styles[0] in ['ReportHeading2','ReportHeading3']:
        prop(p,'outlineLvl',val=1 if styles[0]=='ReportHeading2' else 2)

# Clear the two front-matter footers, retaining their parts and references.
for name in ['word/footer1.xml','word/footer2.xml']:
    f=E.fromstring(parts[name])
    for child in list(f):f.remove(child)
    f.append(node('w:p'));parts[name]=xml(f)

# Replace diagram slots; insert captions; eliminate only accidental body spacers.
rebuilt=[]
for idx,el in enumerate(original):
    if idx>=145 and el.tag==q('w:p') and not text(el).strip() and not el.xpath('.//w:drawing|./w:pPr/w:sectPr',namespaces=NS):continue
    if idx in diagrams:
        p=add_picture(diagrams[idx]);rebuilt.extend([p,caption(figure_captions[idx])]);continue
    if idx in table_captions:
        cp=caption(table_captions[idx]);prop(cp,'keepNext');rebuilt.append(cp)
    if idx in shot_captions:
        rid=el.find('.//a:blip',NS).get(q('r:embed'))
        target=next(x.get('Target') for x in rels if x.get('Id')==rid)
        import io
        w,h=Image.open(io.BytesIO(parts['word/'+target])).size
        size_picture(el,w,h)
        if idx in [305,318,323]:prop(el,'pageBreakBefore')
    if idx in [300,308,312]:prop(el,'pageBreakBefore');prop(el,'spacing',before=0,after=100)
    # The first design figure follows a sizable layer table; start its subsection cleanly.
    if idx in [221,227,230,233]:prop(el,'pageBreakBefore');prop(el,'spacing',before=0,after=100)
    if idx>=359 and idx<=367:
        pp=el.find('w:pPr',NS)
        if pp is not None:
            for x in list(pp.findall('w:numPr',NS)):pp.remove(x)
        prop(el,'ind',left=0,hanging=0)
    rebuilt.append(el)
    if idx in shot_captions:rebuilt.append(caption(shot_captions[idx]))
    if idx==294:
        rebuilt.append(paragraph('TC11 – Protected Document Access',style='ReportHeading3',template=275))
        rebuilt.append(paragraph('Request a document as its owner, an administrator, an unrelated user and an unauthenticated visitor. Verify permitted downloads and denial responses, including direct requests to the document endpoint.'))
        rebuilt.append(paragraph('TC12 – Filtered Report Export',style='ReportHeading3',template=275))
        rebuilt.append(paragraph('Choose report filters as ADMIN, inspect the preview and export Excel and CSV. Compare the exported rows with the filtered database records and verify that non-admin requests are denied.'))
    if idx==367:
        rebuilt.append(paragraph('[10] NIE Research Publication Management System, supplied project source, inspected 3 December 2026. Key files: package.json; prisma/schema.prisma; src/lib/auth.ts; src/lib/auth-helpers.ts; src/server/actions/publication.actions.ts; src/server/services/analytics.service.ts, report.service.ts, excel-import.service.ts and data-quality.service.ts; src/server/test-phase15-comprehensive.ts and src/server/tests/.'))

for child in list(body):body.remove(child)
body.extend(rebuilt)

# Keep table rows intact and repeat headers, especially for the test matrix.
for table in [original[i] for i in table_captions]:
    rows=table.findall('w:tr',NS)
    for j,row in enumerate(rows):
        pr=row.find('w:trPr',NS)
        if pr is None:pr=node('w:trPr');row.insert(0,pr)
        if pr.find('w:cantSplit',NS) is None:pr.append(node('w:cantSplit'))
        if j==0 and pr.find('w:tblHeader',NS) is None:pr.append(node('w:tblHeader'))

# Reuse the existing list rows and formatting with actual figures and tables.
def clone_rows(table,values):
    rows=table.findall('w:tr',NS);sample=rows[1]
    for row in rows[1:]:table.remove(row)
    for vals in values:
        row=deepcopy(sample)
        for cell,value in zip(row.findall('w:tc',NS),vals):replace(cell,value)
        table.append(row)
figure_values=[]
for value in list(figure_captions.values())+list(shot_captions.values()):
    num,desc=value.split(': ',1);figure_values.append([num.replace('Figure','Fig.'),desc,'1'])
clone_rows(original[139],figure_values)
table_values=[]
for value in table_captions.values():
    num,desc=value.split(': ',1);table_values.append([num,desc,'1'])
clone_rows(original[142],table_values)

# Bookmarks and live page references preserve the navigation-table layout.
bookmarks={};bookmark_id=1000
def mark(p,name):
    global bookmark_id
    start=node('w:bookmarkStart',id=bookmark_id,name=name);end=node('w:bookmarkEnd',id=bookmark_id)
    pos=1 if p.find('w:pPr',NS) is not None else 0;p.insert(pos,start);p.append(end)
    bookmarks[text(p).strip()]=name;bookmark_id+=1
for p in body.findall('w:p',NS):
    t=text(p).strip()
    if re.match(r'CHAPTER \d+:',t) or re.match(r'\d+\.\d+(\.\d+)? ',t):mark(p,'report_heading_'+str(bookmark_id))
    elif re.match(r'(Figure|Table) \d+\.\d+:',t):mark(p,'report_caption_'+str(bookmark_id))

def page_ref(cell,anchor,cached='1'):
    p=cell.find('w:p',NS)
    # Retain the original paragraph/run formatting for the page-number cell.
    rpr=p.find('w:r/w:rPr',NS);rpr=deepcopy(rpr) if rpr is not None else None
    for child in list(p):
        if child.tag!=q('w:pPr'):p.remove(child)
    for kind,value in [('begin',None),(None,' PAGEREF '+anchor+' \\h '),('separate',None),('text',cached),('end',None)]:
        r=node('w:r')
        if rpr is not None:r.append(deepcopy(rpr))
        if kind is None:
            e=node('w:instrText');e.text=value;e.set('{http://www.w3.org/XML/1998/namespace}space','preserve')
        elif kind=='text':e=node('w:t');e.text=value
        else:e=node('w:fldChar',fldCharType=kind)
        r.append(e);p.append(r)

ref_targets=[]
for row in original[135].findall('w:tr',NS)[1:]:
    cells=row.findall('w:tc',NS);label=text(cells[0]).strip()
    anchor=bookmarks[label];page_ref(cells[-1],anchor)
    ref_targets.append({'anchor':anchor,'label':label})
for table,values,kind in [(original[139],figure_values,'Figure'),(original[142],table_values,'Table')]:
    for row,vals in zip(table.findall('w:tr',NS)[1:],values):
        label=vals[0].replace('Fig.','Figure')+': '+vals[1]
        anchor=bookmarks[label];page_ref(row.findall('w:tc',NS)[-1],anchor)
        ref_targets.append({'anchor':anchor,'label':label})

settings=E.fromstring(parts['word/settings.xml']);up=settings.find('w:updateFields',NS)
if up is None:up=node('w:updateFields');settings.append(up)
up.set(q('w:val'),'true')
parts['word/settings.xml']=xml(settings)
parts['word/document.xml']=xml(doc);parts['word/_rels/document.xml.rels']=xml(rels)
# PNG content type already exists in the source package.
assert any(x.get('Extension')=='png' for x in ct)
with ZipFile(FINAL,'w',ZIP_DEFLATED) as zout:
    for info in infos:zout.writestr(info,parts[info.filename])
    for name,data in new_media.items():zout.writestr(name,data)
(ROOT/'reference-targets.json').write_text(json.dumps(ref_targets,indent=2))
print(FINAL)
print('Added',len(new_media),'diagrams;',len(ref_targets),'page references')
