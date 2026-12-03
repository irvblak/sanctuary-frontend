(function(global){
  "use strict";
  const ACTIVITIES=[
    ["art-club","Art Club"],["book-club","Book Club"],["bowls","Bowls"],["bridge","Bridge"],
    ["computer-art","Computer Art"],["cookery","Cookery"],["daffs-caff","Daff’s Caff"],["discussion-group","Discussion Group"],["entertainment","Entertainment"],["fitness","Fitness"],
    ["gardening","Gardening"],["mahjong","Mahjong"],["quiz","Quiz"],["raconteurs","Raconteurs"],
    ["rummikub","Rummikub"],["spa","Spa"],["table-tennis","Table Tennis"],["walking-group","Walking Group"]
  ];
  const activityAliases = new Map();
  let activityRequest;
  const ACTIVITY_SUBCATEGORIES={spa:[["ladies","Ladies"],["gentlemen","Gentlemen"]]};
  const SECTIONS=[
    {key:"letters-to-panel",title:"Letters to the Panel",hat:"Member",icon:"✉",libraryDescription:"Opening letters to the Panel are independently reviewed by the Letters Editor."},
    {key:"letters-to-committee",title:"Letters to RAP — Mews and Court",hat:"Member",icon:"✉",libraryDescription:"Opening letters to Mews or Court are independently reviewed by the Letters Editor."},
    {key:"events",title:"Events",hat:"Event Host",icon:"🎪",libraryDescription:"Event Notices and lasting Event information."},
    {key:"club-activities",title:"Club Activities",hat:"Activity Organiser",icon:"🌱",libraryDescription:"Information and work from each Club activity.",subcategories:ACTIVITIES},
    {key:"reading-room",title:"Reading Room",hat:"Writer",icon:"✍️",libraryDescription:"Articles, stories and courteous correspondence by members.",subcategories:[["articles-stories","Articles & Stories"],["letter-to-committee","Letters to RAP — Mews and Court"],["letter-to-club-committee","Letters to the Club Committee"],["letter-to-panel","Letter to the Panel"]]},
    {key:"gallery",title:"Gallery",hat:"Artist",icon:"🎨",libraryDescription:"Artwork by members.",subcategories:[["photo","Photo"],["modern","Modern"],["traditional","Traditional"]],gallery:true},
    {key:"committee-news-information",title:"Club Committee",hat:"Club Committee",icon:"📰",libraryDescription:"News and information from the Club Committee."},
    {key:"residents-association-news-information",title:"Residents Association Panel (RAP)",hat:"Residents Association Panel (RAP)",icon:"👥",libraryDescription:"Panel news, notices and Residents Association information.",subcategories:[["news","News"],["info","Info"],["mews","Mews"],["court","Court"],["mews-condo-site","Mews — Condo/Site"],["court-condo-site","Court — Condo/Site"],["condominium-archive","Condominium archive"]]},
    {key:"general-useful-information",title:"General & Useful Information",hat:"Information Officer",icon:"💡",libraryDescription:"Useful information, recommendations, services and contacts.",subcategories:[["general-information","General Information"],["places-to-go","Places to Go"],["places-to-eat","Places to Eat"],["artisans-services","Artisans & Services"],["useful-contacts","Useful Contacts"],["manuals","Manuals"]],subcategoryLinks:{"general-information":[["Privacy, Security & Data Protection Notice","library-publications.html?id=privacy-security"]]}},
    {key:"administration",title:"Administration & Governance",hat:"Administration & Governance",icon:"🛠️",libraryDescription:"Website governance and Club and condominium administrative information.",subcategories:[["website","Website"],["website-custodian","Website Custodian"],["club-admin","Club Admin"]],subcategoryLinks:{"website":[["Sanctuary Club Website Governance","website-governance.html"],["The Sanctuary Website Audit Trail","audit-trail-notice.html"],["Sanctuary Website Custody and Operating Guide","swcg-draft.html"]]}},
    {key:"services",title:"Services",hat:"Services",icon:"🔧",libraryDescription:"Service information and notices."},
    {key:"website-help",title:"Website Help",hat:"Website Helper",icon:"🌿",libraryDescription:"Practical website help and supporting information."},
    {key:"learning",title:"Library Education",hat:"All Role Holders",icon:"📘",libraryDescription:"Practical guides and reference material.",dynamicSubcategories:true,subcategories:[
      ["event-host","Event Host"],["activity-organiser","Activity Organiser"],["writer","Writer"],["artist","Artist"],
      ["committees","Club Committee"],["residents-association","Residents Association Panel (RAP)"],
      ["information-officer","Information Officer"],["services","Services"],["website-custodian-wc","Website Custodian (WC)"],["website-administration-wa","Website Administration (WA)"],["club-admin","Club Admin"],["website-helper","Website Helper"]
    ],subcategoryLinks:{
      "event-host":[["Event Host Guide","role-guide.html?role=event-host"]],
      "activity-organiser":[["Activity Organiser Guide","role-guide.html?role=activity-organiser"]],
      "writer":[["Writer Guide","role-guide.html?role=writer"]],
      "artist":[["Artist Guide","role-guide.html?role=artist"],["Your Organiser Guide","library-publications.html?id=design-studio-guide"]],
      "committees":[["Club Committee Guide","role-guide.html?role=club-publications"]],
      "residents-association":[["Residents Association Guide","role-guide.html?role=residents-association-panel"]],
      "club-admin":[["Club Admin Guide","role-guide.html?role=club-admin"]],
      "administration":[["Administration Structure","library-publications.html?id=administration-structure"]],
      "website-helper":[["Website Helper Guide","role-guide.html?role=website-helper"]]
    }}
  ];
  const ALIASES={"clubhouse":"events","event-hosts":"events","notices-news":"committee-news-information","club-publications":"committee-news-information","committee":"committee-news-information","residents-association":"residents-association-news-information","writers":"reading-room","members-articles-stories":"reading-room","artists":"gallery","useful-information":"general-useful-information","information-officer":"general-useful-information","art-teacher":"gallery","website-helpers":"website-help","guides-help":"website-help","condominium":"administration","editorial":"administration"};
  const slug=value=>String(value||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"");
  function originalSection(item){
    const canvas=item?.canvas_data||{};
    const raw=slug(canvas.section||canvas.department||item.section||item.department||item.category||"");
    const section=ALIASES[raw]||raw;
    const mode=slug(item.mode||canvas.mode);
    const role=slug(item.acting_role||canvas.acting_role);
    const scope=slug(item.tertiary_category||canvas.tertiary_category);
    if(section==="committee-news-information"||["committee","club-publications"].includes(mode)){
      return scope==="club-committee"?"committee-news-information":"residents-association-news-information";
    }
    if(mode==="panel"||mode==="condominium"||["admin-condo","condo-admin","condominium-coordinator"].includes(role)||scope==="condo-admin")return "residents-association-news-information";
    return section||"general-useful-information";
  }
  function publicationWorkKind(item){const canvas=item&&item.canvas_data&&typeof item.canvas_data==="object"?item.canvas_data:{};const collection=slug(item?.collection||canvas.collection||"library");const kind=slug(item?.work_kind||canvas.work_kind||"");return collection==="school"||kind==="learning"?"learning":"information"}
  function isManualPublication(item){
    const canvas=item?.canvas_data&&typeof item.canvas_data==="object"?item.canvas_data:{};
    const type=slug(item?.learning_type||canvas.learning_type||canvas.state?.learningType||"");
    const subject=slug(item?.subcategory||item?.tertiary_category||canvas.subcategory||canvas.tertiary_category||canvas.state?.tertiaryCategory||"");
    return type==="manual"||subject==="manuals"||slug(item?.category)==="manuals";
  }
  function publicationSection(item){return isManualPublication(item)?"general-useful-information":publicationWorkKind(item)==="learning"?"learning":originalSection(item)}
  function publicationCollection(){return"library"}
  const TEACHING_ROLES={
    host:"Event Host",activity:"Activity Organiser",writer:"Writer",artist:"Artist",
    "art-teacher":"Artist",committee:"Club Committee","club-publications":"Club Committee",
    panel:"Residents Association Panel (RAP)",services:"Services","information-officer":"Information Officer",
    "website-helper":"Website Helper",condominium:"Residents Association Panel (RAP)"
  };
  function teachingRole(item){
    const canvas=item?.canvas_data&&typeof item.canvas_data==="object"?item.canvas_data:{};
    const acting=slug(item?.acting_role||canvas.acting_role);
    const named={"copy-editor":"Literary Editor",editor:"Literary Editor","letters-editor":"Letters Editor","art-editor":"Art Editor or Curator",
      "website-custodian":"Website Custodian (WC)","admin-website":"Website Administration (WA)",
      "admin-club":"Club Admin","condominium-coordinator":"Club Admin","condo-admin":"Club Admin"};
    if(named[acting])return named[acting];
    const mode=slug(item?.mode||canvas.mode);
    if(["committee","club-publications"].includes(mode)&&originalSection(item)!=="committee-news-information")return "Residents Association Panel (RAP)";
    if(TEACHING_ROLES[mode])return TEACHING_ROLES[mode];
    const raw=slug(canvas.section||canvas.department||item?.department||item?.category);
    if(raw==="art-teacher")return "Artist";
    const fallback={events:"Event Host","club-activities":"Activity Organiser","reading-room":"Writer",gallery:"Artist",
      "committee-news-information":"Club Committee","residents-association-news-information":"Residents Association Panel (RAP)",
      "general-useful-information":"Information Officer","website-help":"Website Helper",administration:"Administration & Governance"};
    return fallback[originalSection(item)]||"Role Holder";
  }
  function publicationShelfSubject(item){
    const canvas=item?.canvas_data||{};const scope=String(item?.subcategory_name||item?.tertiary_category||canvas.subcategory_name||canvas.tertiary_category||canvas.scope_name||"").trim();
    const section=originalSection(item),role=String(item?.acting_role||canvas.acting_role||"");
    const mode=slug(item?.mode||canvas.mode);
    const rawSection=slug(canvas.section||canvas.department||item?.section||item?.department||item?.category);
    if(section==="club-activities")return activitySubject(scope);
    if(section==="committee-news-information")return "";
    if(["committee","club-publications"].includes(mode)||ALIASES[rawSection]==="committee-news-information"||rawSection==="committee-news-information"){
      return slug(scope)==="court"||["court_committee_secretary","rap_court_secretary"].includes(role)?"Court":"Mews";
    }
    if(mode==="condominium"||["admin_condo","condo_admin","condominium_coordinator"].includes(role)||slug(scope)==="condo-admin"){
      return ["mews-condo-site","court-condo-site"].includes(slug(scope))?scope:"Condominium archive";
    }
    if(section==="administration"){
      if(role==="admin_club"||["club-admin","club-condominium-administration"].includes(slug(scope)))return "Club Admin";
    }
    return scope;
  }
  function publicationSubcategory(item){
    if(isManualPublication(item))return "Manuals";
    const canvas=item?.canvas_data&&typeof item.canvas_data==="object"?item.canvas_data:{};
    const scope=publicationShelfSubject(item);
    if(publicationWorkKind(item)!=="learning")return scope==="Website Custodian (WC)"?"Website Custodian":scope;
    const role=teachingRole(item);
    const generic=["library-guide","for-gallery","art-teacher","art-editor","website","website-custodian","club-condominium-administration"];
    return scope&&slug(scope)!==slug(role)&&!generic.includes(slug(scope))?role+" — "+scope:role;
  }
  const REGISTER_GROUPS=[
    {"label": "Events & Activities", "roles": [["host", "Event Host", "roleHost"], ["clubhouse_publisher", "Clubhouse Publisher", "roleClubhousePublisher"], ["activity_organiser", "Activity Organiser", "roleActivityOrganiser"]]},
    {"label": "Club Committee", "roles": [["club_committee_chair", "Chair", "roleCommitteeChair"], ["club_committee_secretary", "Secretary", "roleCommitteeSecretary"], ["club_committee_treasurer", "Treasurer", "roleCommitteeTreasurer"], ["club_committee_officer", "Officer", "roleCommitteeOfficer"]]},
    {"label": "Mews", "roles": [["rap_mews_condo_site_officer", "Condo/Site Officer", "roleMewsCondo"], ["rap_mews_secretary", "Secretary", "roleMewsSecretary"], ["rap_mews_officer", "Officer", "roleMewsOfficer"]]},
    {"label": "Court", "roles": [["rap_court_condo_site_officer", "Condo/Site Officer", "roleCourtCondo"], ["rap_court_secretary", "Secretary", "roleCourtSecretary"], ["rap_court_officer", "Officer", "roleCourtOfficer"]]},
    {"label": "Residents Association Panel (RAP)", "roles": [["ra_chair", "Chair", "roleRaChair"], ["ra_secretary", "Secretary", "roleRaSecretary"], ["ra_treasurer", "Treasurer", "roleRaTreasurer"], ["ra_officer", "Officer", "roleRaOfficer"]]},
    {"label": "Curators & Editors", "roles": [["copy_editor", "Literary Editor", "roleCopyEditor"], ["letters_editor", "Letters Editor", "roleLettersEditor"], ["art_editor", "Art Editor or Curator", "roleArtEditor"]]},
    {"label": "Other Club Roles", "roles": [["website_helper", "Website Helper", "roleWebsiteHelper"], ["services", "Services", "roleServices"], ["information_officer", "Information Officer — all subjects", "roleInformationOfficer"], ["information_officer_general_information", "Information Officer — General Information", "roleInfoGeneralInformation"], ["information_officer_places_to_go", "Information Officer — Places to Go", "roleInfoPlacesToGo"], ["information_officer_places_to_eat", "Information Officer — Places to Eat", "roleInfoPlacesToEat"], ["information_officer_artisans_services", "Information Officer — Artisans & Services", "roleInfoArtisansServices"], ["information_officer_useful_contacts", "Information Officer — Useful Contacts", "roleInfoUsefulContacts"], ["information_officer_manuals", "Information Officer — Manuals", "roleInfoManuals"]]},
    {"label": "Administration & Governance", "roles": [["website_custodian", "Website Custodian", "roleWebsiteCustodian"], ["admin_website", "Website Administration (WA)", "roleAdminWebsite"]]},
    {"label": "Club Admin", "roles": [["admin_club", "Club Admin", "roleAdminClub"]]}
  ];
  const PRODUCTION_HATS=[
    {"key": "host", "label": "Event Host", "roles": ["host"], "mode": "host", "destination": "notices-news", "department": "events", "iconId": "role-host", "description": "Create Calendar or Library work."},
    {"key": "activity", "label": "Activity Organiser", "roles": ["activity_organiser"], "mode": "activity", "destination": "club-activities", "department": "club-activities", "iconId": "role-activity", "description": "Create Calendar or Library work."},
    {"key": "writer", "label": "Writer", "roles": ["writer", "news_contributor"], "mode": "writer", "destination": "members-articles-stories", "department": "reading-room", "iconId": "role-news", "fixedSubcategories": [["articles-stories", "Articles & Stories"], ["letter-to-panel", "Letters to the Panel"], ["letter-to-committee", "Letters to RAP — Mews and Court"], ["letter-to-club-committee", "Letters to the Club Committee"]], "description": "Create Calendar or Library work."},
    {"key": "artist", "label": "Artist", "roles": ["artist"], "mode": "artist", "destination": "gallery", "department": "gallery", "iconId": "role-artist", "fixedSubcategories": [["photo", "Photo"], ["modern", "Modern"], ["traditional", "Traditional"]], "description": "Create Calendar or Library work."},
    {"key": "committee", "label": "Club Committee", "roles": ["club_committee_secretary"], "mode": "committee", "destination": "notices-news", "department": "committee-news-information", "iconId": "role-committee", "description": "Create Calendar or Library work.", "fixedSubcategories": [], "defaultSubject": ["club-committee", "Club Committee"]},
    {"key": "panel", "label": "Residents Association Panel (RAP)", "roles": ["panel", "residents_association", "ra_chair", "ra_secretary", "ra_treasurer", "ra_officer", "panel_secretary"], "mode": "panel", "destination": "notices-news", "department": "residents-association-news-information", "iconId": "role-panel", "description": "Create Calendar or Library work."},
    {"key": "rap-area", "label": "RAP — Mews and Court", "mode": "committee", "destination": "notices-news", "department": "residents-association-news-information", "roles": ["rap_mews_secretary", "rap_court_secretary"], "iconId": "role-panel", "fixedSubcategories": [["mews", "Mews"], ["court", "Court"]], "subjectRoles": {"mews": ["rap_mews_secretary"], "court": ["rap_court_secretary"]}},
    {"key": "rap-condo", "label": "RAP — Condo/Site", "mode": "condominium", "destination": "useful-information", "department": "residents-association-news-information", "roles": ["rap_mews_condo_site_officer", "rap_court_condo_site_officer"], "iconId": "role-panel", "fixedSubcategories": [["mews-condo-site", "Mews — Condo/Site"], ["court-condo-site", "Court — Condo/Site"]], "subjectRoles": {"mews-condo-site": ["rap_mews_condo_site_officer"], "court-condo-site": ["rap_court_condo_site_officer"]}},
    {"key": "information-officer", "label": "Information Officer", "roles": ["information_officer", "information_officer_general_information", "information_officer_places_to_go", "information_officer_places_to_eat", "information_officer_artisans_services", "information_officer_useful_contacts", "information_officer_manuals"], "mode": "information-officer", "destination": "useful-information", "department": "general-useful-information", "iconId": "role-news", "fixedSubcategories": [["general-information", "General Information"], ["places-to-go", "Places to Go"], ["places-to-eat", "Places to Eat"], ["artisans-services", "Artisans & Services"], ["useful-contacts", "Useful Contacts"], ["manuals", "Manuals"]], "description": "Create Calendar or Library work.", "subjectRoles": {"general-information": ["information_officer_general_information", "information_officer"], "places-to-go": ["information_officer_places_to_go", "information_officer"], "places-to-eat": ["information_officer_places_to_eat", "information_officer"], "artisans-services": ["information_officer_artisans_services", "information_officer"], "useful-contacts": ["information_officer_useful_contacts", "information_officer"], "manuals": ["information_officer_manuals", "information_officer"]}},
    {"key": "website-helper", "label": "Website Helper", "roles": ["website_helper", "website_helper_general_website_help", "website_helper_studio_help"], "mode": "website-helper", "destination": "guides-help", "department": "website-help", "iconId": "role-helper", "fixedSubcategories": [["general-website-help", "General Website Help"], ["studio-help", "Studio Help"]], "description": "Create Calendar or Library work.", "subjectRoles": {"general-website-help": ["website_helper_general_website_help"], "studio-help": ["website_helper_studio_help"]}},
    {"key": "services", "label": "Services", "roles": ["services"], "mode": "services", "destination": "notices-news", "department": "services", "iconId": "role-services", "description": "Create Calendar or Library work."},
    {"key": "website-custodian", "label": "Website Custodian", "roles": ["website_custodian"], "mode": "administration", "destination": "administration", "department": "administration", "iconId": "role-admin", "fixedSubcategories": [["website-custodian", "Website Custodian"]], "description": "Create Calendar or Library work."},
    {"key": "website-administration", "label": "Website Administration (WA)", "roles": ["admin_website"], "mode": "administration", "destination": "administration", "department": "administration", "iconId": "role-admin", "fixedSubcategories": [["website", "Website"]], "description": "Create Calendar or Library work."},
    {"key": "club-administration", "label": "Club Admin", "roles": ["admin_club"], "mode": "administration", "destination": "administration", "department": "administration", "iconId": "role-admin", "fixedSubcategories": [], "description": "Create Calendar or Library work.", "defaultSubject": ["club-admin", "Club Admin"]}
  ];
  const INFORMATION_OFFICER_SUBJECT_ROLES={"general-information": "information_officer_general_information", "places-to-go": "information_officer_places_to_go", "places-to-eat": "information_officer_places_to_eat", "artisans-services": "information_officer_artisans_services", "useful-contacts": "information_officer_useful_contacts", "manuals": "information_officer_manuals"};
  const WEBSITE_HELPER_SUBJECT_ROLES={"general-website-help": "website_helper_general_website_help", "studio-help": "website_helper_studio_help"};
  function appointmentScopes() {
    return ACTIVITIES.flatMap(([key,label])=>{
      const groups=ACTIVITY_SUBCATEGORIES[key]||[];
      return [[key,groups.length?label+" — all groups":label],
        ...groups.map(([sub,name])=>[key+"-"+sub,label+" — "+name])];
    });
  }
  const ACTIVITY_APPOINTMENT_SCOPES=appointmentScopes();
  function setActivityCatalog(activities) {
    if(!Array.isArray(activities)||!activities.length)throw new Error("Club Activities could not be loaded.");
    ACTIVITIES.splice(0, ACTIVITIES.length, ...activities.map(({key,name})=>[key,name]));
    ACTIVITY_APPOINTMENT_SCOPES.splice(0, ACTIVITY_APPOINTMENT_SCOPES.length, ...appointmentScopes());
    activityAliases.clear();
    for(const {key,name,previous_names} of activities){
      const names=[key,name,...previous_names];
      if(key==="art-club")names.push("art-group");
      for(const alias of names){
        activityAliases.set(slug(alias),name);
        for(const [division,label] of ACTIVITY_SUBCATEGORIES[key]||[]){
          const current=name+" — "+label;
          activityAliases.set(slug(alias+"-"+division),current);
          activityAliases.set(slug(alias+" — "+label),current);
        }
      }
    }
  }
  function loadActivityCatalog() {
    activityRequest ??= fetch("https://sanctuary-backend-8iqc.onrender.com/api/club-activities",{
      cache:"no-store",signal:global.AbortSignal?.timeout?.(5000)
    }).then(async response=>{
      if(!response.ok)throw new Error("Club Activities could not be loaded.");
      const {activities}=await response.json();
      setActivityCatalog(activities);
    }).catch(()=>false);
    return activityRequest;
  }
  function activitySubject(subject) {
    return activityAliases.get(slug(subject))||subject;
  }
  function hatSubjects(hat,assignedActivities,assignedRoles){
    if(hat.key==="activity")return ACTIVITIES.filter(([key])=>!assignedActivities||assignedActivities.includes(key)||(ACTIVITY_SUBCATEGORIES[key]||[]).some(([sub])=>assignedActivities.includes(key+"-"+sub)));
    return (hat.fixedSubcategories||[]).filter(([key])=>!assignedRoles||!hat.subjectRoles||hat.subjectRoles[key]?.some(role=>assignedRoles.includes(role)));
  }
  function hatSubdivision(hat,subject,assignedActivities){if(hat.key==="writer"&&subject==="letter-to-committee")return [["mews","Mews"],["court","Court"]];return hat.key==="activity"?(ACTIVITY_SUBCATEGORIES[subject]||[]).filter(([key])=>!assignedActivities||assignedActivities.includes(subject)||assignedActivities.includes(subject+"-"+key)):[];}
  function libraryTarget(hat,subject="",subdivision="",stream="teaching",kind="information"){
    if(hat.key==="writer"&&subject==="letter-to-club-committee")return "panel-letters.html?destination=club-committee";
    if(hat.key==="writer"&&["letter-to-panel","letter-to-committee"].includes(subject)&&kind!=="learning")return "panel-letters.html?destination="+(subject==="letter-to-panel"?"panel":"committee")+(subject==="letter-to-committee"&&subdivision?"&area="+(subdivision==="mews"?"Mews":"Court"):"");
    if(subject==="manuals")return "library.html?section=general-useful-information&subject=Manuals#general-useful-information";
    const params=new URLSearchParams({section:kind==="learning"?"learning":hat.department,hat:hat.key});
    const main=(kind!=="learning"&&hat.key==="club-administration"?hat.defaultSubject:null)||hatSubjects(hat).find(([key])=>key===subject);
    const sub=hatSubdivision(hat,subject).find(([key])=>key===subdivision);
    if(main)params.set("subject",main[1]+(sub?" — "+sub[1]:""));

    return "library.html?"+params.toString()+"#"+(kind==="learning"?"learning":hat.department);
  }
  function creationTarget(hat,kind,subject="",subdivision="",stream="teaching",actingRole=""){
    if(hat.key==="writer"&&subject==="letter-to-club-committee")return "panel-letters.html?compose=1&destination=club-committee";
    if(hat.key==="writer"&&["letter-to-panel","letter-to-committee"].includes(subject)&&kind==="information")return "panel-letters.html?compose=1&destination="+(subject==="letter-to-panel"?"panel":"committee")+(subject==="letter-to-committee"&&subdivision?"&area="+(subdivision==="mews"?"Mews":"Court"):"");
    const main=hat.defaultSubject||hatSubjects(hat).find(([key])=>key===subject);
    if(hat.defaultSubject)subject=hat.defaultSubject[0];
    const sub=hatSubdivision(hat,subject).find(([key])=>key===subdivision);
    const name=main?main[1]+(sub?" — "+sub[1]:""):"";
    const params=new URLSearchParams({from:"yds",acting_role:actingRole,department:hat.department,section:hat.department,scope:subject,scope_name:name,subcategory:subject,subcategory_name:name,tertiary:name,subdivision,hat:hat.key});
    if(kind==="calendar"){
      params.set("mode",hat.mode==="host"?"host":"post");params.set("source",hat.mode);params.set("status","draft");params.set("visibility","private");params.set("retention","60-days");
      return "host-event-form.html?"+params.toString();
    }
    params.set("mode",hat.mode);params.set("type","standing");params.set("destination",hat.destination);params.set("collection","library");params.set("retention","permanent");params.set("work_kind",kind==="learning"?"learning":"information");params.set("approval",["writer","artist"].includes(hat.mode)?"editor":"self");
    if(kind==="learning")params.set("learning_stream",stream==="learning"?"learning":"teaching");
    return "design-studio-canvas.html?"+params.toString();
  }
  function publicationLearningStream(item){const canvas=item?.canvas_data||{};const value=slug(item?.learning_stream||canvas.learning_stream||canvas.state?.learningStream||"teaching");return value==="learning"?"learning":"teaching";}
  function publicationHatKey(item){
    const canvas=item?.canvas_data||{};const mode=slug(item?.mode||canvas.mode);const role=slug(item?.acting_role||canvas.acting_role).replace(/-/g,"_");
    if(mode==="art-teacher")return "artist";
    if(["committee","club-publications"].includes(mode))return originalSection(item)==="committee-news-information"?"committee":"panel";
    if(mode==="condominium"||(mode==="administration"&&originalSection(item)==="residents-association-news-information"))return "panel";
    const match=PRODUCTION_HATS.find(h=>h.roles.includes(role))||PRODUCTION_HATS.find(h=>h.mode===mode&&h.mode!=="administration");
    if(match)return match.key;
    const scope=slug(item?.tertiary_category||canvas.tertiary_category);
    if(mode==="administration")return scope==="website-custodian"?"website-custodian":scope==="website"?"website-administration":"club-administration";
    return "";
  }

  const LIBRARY_DESTINATIONS=[
    {hat:"host",label:"Events"},
    {hat:"activity",label:"Club Activities"},
    {hat:"writer",label:"Articles & Stories"},
    {hat:"artist",label:"Art & Photography"},
    {hat:"committee",label:"Club Committee"},
    {hat:"panel",label:"Residents Association Panel (RAP)"},
    {hat:"information-officer",label:"General & Useful Information"},
    {hat:"website-helper",label:"Website Help"},
    {hat:"services",label:"Services"},
    {hat:"website-custodian",label:"Website Custodianship"},
    {hat:"website-administration",label:"Website Administration"},
    {hat:"club-administration",label:"Club Admin"}
  ];
  function libraryDestination(hatKey){return LIBRARY_DESTINATIONS.find(d=>d.hat===hatKey);}
  function libraryDestinationSubjects(hatKey){
    const hat=PRODUCTION_HATS.find(h=>h.key===hatKey);
    if(!hat)return [];
    if(hatKey==="panel")return ["News","Info","Mews","Court","Condominium archive"];
    return hatSubjects(hat).flatMap(([key,label])=>{
      const groups=hatSubdivision(hat,key);
      return groups.length?groups.map(([,group])=>label+" — "+group):[label];
    });
  }
  function roleFamilyForRole(role){
    role=String(role||"").trim().toLowerCase().replace(/[\s-]+/g,"_");
    const direct={clubhouse_publisher:"host",copy_editor:"writer",letters_editor:"writer",editor:"writer",news_contributor:"writer",art_editor:"artist",art_teacher:"artist",panel_secretary:"panel",residents_association:"panel",panel:"panel",website_helper:"website-helper",information_officer:"information-officer"};
    if(direct[role])return direct[role];
    if(role.startsWith("club_committee_"))return "committee";
    if(role.startsWith("ra_")||role.startsWith("rap_"))return "panel";
    if(role.startsWith("information_officer_"))return "information-officer";
    if(role.startsWith("website_helper_"))return "website-helper";
    return PRODUCTION_HATS.find(h=>h.roles.includes(role))?.key||"";
  }
  global.SanctuaryContentStructure={loadActivityCatalog,setActivityCatalog,activitySubject,roleFamilyForRole,INFORMATION_OFFICER_SUBJECT_ROLES,WEBSITE_HELPER_SUBJECT_ROLES,LIBRARY_DESTINATIONS,libraryDestination,libraryDestinationSubjects,publicationShelfSubject,isManualPublication,REGISTER_GROUPS,PRODUCTION_HATS,hatSubjects,hatSubdivision,libraryTarget,creationTarget,publicationLearningStream,publicationHatKey,ACTIVITIES,ACTIVITY_APPOINTMENT_SCOPES,ACTIVITY_SUBCATEGORIES,SECTIONS,ALIASES,slug,publicationSection,publicationCollection,publicationSubcategory,publicationWorkKind};
})(window);









