# Function to extract all terms with hierarchy
function Export-TermStoreToCSV {
    param($SiteUrl, $OutputPath = "TermStoreExport.csv")
    
    Connect-PnPOnline -Url $SiteUrl -Interactive
    
    $results = @()
    
    # Get all term groups
    $termGroups = Get-PnPTermGroup
    
    foreach ($group in $termGroups) {
        $termSets = Get-PnPTermSet -TermGroup $group
        
        foreach ($termSet in $termSets) {
            # Get all terms in term set (including children)
            $terms = Get-PnPTerm -TermSet $termSet -Recursive -IncludeChildTerms
            
            foreach ($term in $terms) {
                $results += [PSCustomObject]@{
                    TermGroup = $group.Name
                    TermSet = $termSet.Name
                    TermName = $term.Name
                    TermGuid = $term.Id
                    TermPath = $term.PathOfTerm
                    ParentTerm = if($term.Parent) { $term.Parent.Name } else { "Root" }
                    IsRoot = [string]::IsNullOrEmpty($term.PathOfTerm.Split(';')[0])
                }
            }
        }
    }
    
    $results | Export-Csv -Path $OutputPath -NoTypeInformation
    Disconnect-PnPOnline
}

# Usage
Export-TermStoreToCSV -SiteUrl "https://contoso.sharepoint.com/sites/yoursite"